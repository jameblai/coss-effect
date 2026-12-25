import { Schema } from "effect"
import type { View } from "effect/ui"
import { getComposerQuery } from "#lib/composer-query"

/**
 * The composer's draft and how it lives in the page: text nodes and token
 * elements inside a contenteditable element (or a textarea's value), read
 * from and written to it. Everything here works on the DOM directly.
 */

const TokenFields = {
  id: Schema.String,
  label: Schema.String,
  /** The character that opened the suggestion list the token was picked from. */
  trigger: Schema.String,
  /** A category of your own, such as `"person"` or `"team"`. */
  kind: Schema.optional(Schema.String),
  /** Opaque data kept with the token through editing, undo, copy and paste. */
  data: Schema.optional(Schema.String),
  /** What the token reads as in plain text, `trigger` and `label` when left out. */
  text: Schema.optional(Schema.String)
}

/** A picked mention or action in a draft. */
export const ComposerTokenPart = Schema.Struct({
  type: Schema.Literals(["mention", "action"]),
  ...TokenFields
})
export type ComposerTokenPart = typeof ComposerTokenPart.Type

/** A run of text, or a token. */
export const ComposerPart = Schema.Union([
  Schema.Struct({ type: Schema.Literal("text"), text: Schema.String }),
  ComposerTokenPart
])
export type ComposerPart = typeof ComposerPart.Type

/** A draft: what a composer takes as `value`. Use this schema for the field of your Model that holds it. */
export const ComposerValue = Schema.Array(ComposerPart)
export type ComposerValue = typeof ComposerValue.Type

/** The suggestion query the caret is in. `key` tells two queries with the same text apart. Don't store or parse it. */
export const ComposerQuery = Schema.Struct({
  character: Schema.String,
  text: Schema.String,
  key: Schema.String
})
export type ComposerQuery = typeof ComposerQuery.Type

/** A suggestion. Its `id` is unique within its trigger. */
export const ComposerItemValue = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  /** Skipped by the arrow keys, and can't be picked. */
  disabled: Schema.optional(Schema.Boolean),
  description: Schema.optional(Schema.String),
  /** For the list you draw. It isn't kept in the draft. */
  icon: Schema.optional(Schema.declare((u): u is View.Content<never> => u !== null && typeof u !== "string")),
  /** `"mention"` unless set. `"text"` inserts the item's `text` as plain characters instead of a token. */
  type: Schema.optional(Schema.Literals(["mention", "action", "text"])),
  kind: Schema.optional(Schema.String),
  data: Schema.optional(Schema.String),
  text: Schema.optional(Schema.String)
})
export type ComposerItemValue = typeof ComposerItemValue.Type

/** Decides whether an item matches the query's text. */
export type ComposerItemFilter = (item: ComposerItemValue, query: string) => boolean

/** One source of suggestions, opened by typing its `character` at the start of a word. */
export const ComposerTrigger = Schema.Struct({
  character: Schema.String,
  items: Schema.Array(ComposerItemValue),
  /** `"loading"` and `"error"` keep the popup open without items. `"ready"` unless set. */
  status: Schema.optional(Schema.Literals(["ready", "loading", "error"])),
  /** The query text fetched `items` belong to. They are left out for any other. */
  itemsFor: Schema.optional(Schema.String),
  /** The `key` of the query fetched `items` belong to. They are left out for any other. */
  queryKey: Schema.optional(Schema.String),
  /** Keeps the popup open when nothing matches. */
  showEmpty: Schema.optional(Schema.Boolean),
  maxQueryLength: Schema.optional(Schema.Finite),
  /** Items whose label contains the query unless set. `null` shows `items` as they are. */
  filter: Schema.optional(
    Schema.NullOr(Schema.declare((u): u is ComposerItemFilter => typeof u === "function"))
  )
})
export type ComposerTrigger = typeof ComposerTrigger.Type

const queryNodeIds = new WeakMap<Text, number>()
let nextQueryNodeId = 0

/** A query, with where it is in the page. */
export type ActiveQuery = ComposerQuery & {
  node: Text
  start: number
  end: number
  spaceAfter: boolean
}

type MutablePart = { type: "text"; text: string } | ComposerTokenPart

function pushText(parts: Array<MutablePart>, text: string): void {
  if (!text) return
  const previous = parts[parts.length - 1]
  if (previous?.type === "text") previous.text += text
  else parts.push({ type: "text", text })
}

export function readValue(
  root: HTMLElement,
  ignoreTrailingPlaceholder = true,
): ComposerValue {
  if (root instanceof HTMLTextAreaElement) {
    return root.value ? [{ type: "text", text: root.value }] : []
  }
  const parts: Array<MutablePart> = []
  function children(parent: HTMLElement): void {
    const nodes = Array.from(parent.childNodes)
    for (const [index, node] of nodes.entries()) {
      if (node instanceof Text) {
        pushText(parts, node.data)
        continue
      }
      if (!(node instanceof HTMLElement)) continue
      const tokenType = node.dataset.composerToken
      if (tokenType === "mention" || tokenType === "action") {
        parts.push({
          type: tokenType,
          id: node.dataset.id ?? "",
          label: node.dataset.label ?? "",
          trigger: node.dataset.trigger ?? "@",
          ...(node.dataset.kind ? { kind: node.dataset.kind } : {}),
          ...(node.dataset.data !== undefined
            ? { data: node.dataset.data }
            : {}),
          ...(node.dataset.text !== undefined
            ? { text: node.dataset.text }
            : {}),
        })
      } else if (node.tagName === "BR") {
        if (node.hasAttribute("data-composer-placeholder")) continue
        // Browsers end empty lines with a placeholder BR, which is not another newline.
        if (!ignoreTrailingPlaceholder || index !== nodes.length - 1)
          pushText(parts, "\n")
      } else {
        const isBlock = node.tagName === "DIV" || node.tagName === "P"
        if (
          isBlock &&
          index > 0 &&
          !(nodes[index - 1] instanceof HTMLBRElement)
        )
          pushText(parts, "\n")
        children(node)
        if (isBlock && index < nodes.length - 1) {
          const next = nodes[index + 1]
          if (
            !(
              next instanceof HTMLElement &&
              (next.tagName === "DIV" || next.tagName === "P")
            )
          )
            pushText(parts, "\n")
        }
      }
    }
  }
  children(root)
  return parts
}

function normalizeValue(value: ComposerValue): ComposerValue {
  const parts: Array<MutablePart> = []
  for (const part of value) {
    if (part.type === "text") pushText(parts, part.text)
    else parts.push(part)
  }
  return parts
}

export function equalValue(left: ComposerValue, right: ComposerValue): boolean {
  const a = normalizeValue(left)
  const b = normalizeValue(right)
  return (
    a.length === b.length &&
    a.every((part, index) => {
      const other = b[index]
      if (part.type === "text")
        return other?.type === "text" && part.text === other.text
      return (
        other?.type !== "text" &&
        other?.type === part.type &&
        other.id === part.id &&
        other.label === part.label &&
        other.trigger === part.trigger &&
        other.kind === part.kind &&
        other.data === part.data &&
        other.text === part.text
      )
    })
  )
}

/** A draft as plain text. A token reads as its `text`, or as its trigger and label: `@Sam Rivera`. */
export function getComposerText(value: ComposerValue): string {
  return value
    .map((part) =>
      part.type === "text"
        ? part.text
        : (part.text ?? `${part.trigger}${part.label}`),
    )
    .join("")
}

function createToken(part: ComposerTokenPart): HTMLSpanElement {
  const token = document.createElement("span")
  token.dataset.composerToken = part.type
  token.dataset.id = part.id
  token.dataset.label = part.label
  token.dataset.trigger = part.trigger
  if (part.kind) token.dataset.kind = part.kind
  if (part.data !== undefined) token.dataset.data = part.data
  if (part.text !== undefined) token.dataset.text = part.text
  token.contentEditable = "false"
  const fallback = document.createElement("span")
  fallback.dataset.slot = "composer-token-fallback"
  fallback.textContent = part.text ?? `${part.trigger}${part.label}`
  const renderer = document.createElement("span")
  renderer.dataset.slot = "composer-token-renderer"
  token.append(fallback, renderer)
  return token
}

export function writeValue(root: HTMLElement, value: ComposerValue): void {
  if (root instanceof HTMLTextAreaElement) {
    root.value = getComposerText(value)
    return
  }
  const fragment = document.createDocumentFragment()
  for (const part of value) {
    if (part.type !== "text") fragment.append(createToken(part))
    else if (part.text) fragment.append(document.createTextNode(part.text))
  }
  if (getComposerText(value).endsWith("\n")) {
    const placeholder = document.createElement("br")
    placeholder.dataset.composerPlaceholder = ""
    fragment.append(placeholder)
  }
  root.replaceChildren(fragment)
}

export function insertPlainText(root: HTMLElement, text: string): void {
  const selection = window.getSelection()
  if (
    !selection?.rangeCount ||
    !root.contains(selection.anchorNode) ||
    !root.contains(selection.focusNode)
  )
    return
  const range = selection.getRangeAt(0)
  range.deleteContents()
  const node = document.createTextNode(text.replace(/\r\n?/g, "\n"))
  range.insertNode(node)
  range.setStart(node, node.length)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
}

function placeCaretAfterToken(
  root: HTMLElement,
  selection: Selection | null,
): void {
  if (!selection?.rangeCount) return
  const range = selection.getRangeAt(0)
  if (!range.collapsed) return
  const anchor = selection.anchorNode
  const token = (
    anchor instanceof Element ? anchor : anchor?.parentElement
  )?.closest("[data-composer-token]")
  if (token && root.contains(token)) {
    const next = token.nextSibling
    if (next instanceof Text && /^\s/u.test(next.data)) {
      selection.collapse(next, 1)
    } else if (token.parentNode) {
      selection.collapse(
        token.parentNode,
        Array.from(token.parentNode.childNodes).indexOf(token) + 1,
      )
    }
    return
  }
  const { startContainer, startOffset } = range
  if (startContainer instanceof Text) {
    if (/^\s/u.test(startContainer.data.slice(startOffset)))
      selection.collapse(startContainer, startOffset + 1)
  } else {
    const next = startContainer.childNodes[startOffset]
    if (next instanceof Text && /^\s/u.test(next.data))
      selection.collapse(next, 1)
  }
}

export function currentQuery(
  root: HTMLElement,
  triggers: ReadonlyArray<ComposerTrigger>,
): ActiveQuery | null {
  const selection = window.getSelection()
  if (!selection?.isCollapsed || !root.contains(selection.anchorNode))
    return null
  const node = selection.anchorNode
  if (
    !(node instanceof Text) ||
    node.parentElement?.closest("[data-composer-token]")
  )
    return null
  let caret = selection.anchorOffset
  let merged = false
  // Paste and token deletion can leave one query split across adjacent text nodes.
  while (node.previousSibling instanceof Text) {
    const previous = node.previousSibling
    caret += previous.length
    node.insertData(0, previous.data)
    previous.remove()
    merged = true
  }
  while (node.nextSibling instanceof Text) {
    const next = node.nextSibling
    node.appendData(next.data)
    next.remove()
    merged = true
  }
  if (merged) selection.collapse(node, caret)
  const query = getComposerQuery(
    node.data,
    caret,
    triggers.map((trigger) => trigger.character),
  )
  if (
    !query ||
    query.text.length >
      (triggers.find((trigger) => trigger.character === query.character)
        ?.maxQueryLength ?? Number.POSITIVE_INFINITY)
  )
    return null
  if (
    query.start === 0 &&
    node.previousSibling?.textContent &&
    !/\s$/u.test(node.previousSibling.textContent)
  )
    return null
  if (!queryNodeIds.has(node)) queryNodeIds.set(node, ++nextQueryNodeId)
  return {
    ...query,
    node,
    key: `${queryNodeIds.get(node)}:${query.character}:${query.start}:${caret}:${query.text}`,
  }
}

export function getFilteredItems(
  trigger: ComposerTrigger | undefined,
  query: ComposerQuery | null,
  defaultFilter: (text: string, query: string) => boolean,
): ReadonlyArray<ComposerItemValue> {
  if (
    !trigger ||
    !query ||
    (trigger.status && trigger.status !== "ready") ||
    (trigger.itemsFor !== undefined && trigger.itemsFor !== query.text) ||
    (trigger.queryKey !== undefined && trigger.queryKey !== query.key)
  )
    return []
  if (trigger.filter === null) return trigger.items
  return trigger.items.filter((item) =>
    trigger.filter
      ? trigger.filter(item, query.text)
      : defaultFilter(item.label, query.text),
  )
}

export function hasVisibleItems(
  trigger: ComposerTrigger | undefined,
  options: ReadonlyArray<ComposerItemValue>,
): boolean {
  return Boolean(
    trigger &&
      (options.length ||
        trigger.showEmpty ||
        trigger.status === "loading" ||
        trigger.status === "error"),
  )
}

export function insertItem(
  input: HTMLDivElement,
  query: ActiveQuery,
  suggestion: ComposerItemValue,
): void {
  const range = document.createRange()
  range.setStart(query.node, query.start)
  range.setEnd(query.node, query.end)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  input.focus({ preventScroll: true })
  const node =
    suggestion.type === "text"
      ? document.createTextNode(suggestion.text ?? suggestion.label)
      : createToken({
          type: suggestion.type ?? "mention",
          id: suggestion.id,
          label: suggestion.label,
          trigger: query.character,
          ...(suggestion.kind ? { kind: suggestion.kind } : {}),
          ...(suggestion.data !== undefined ? { data: suggestion.data } : {}),
          ...(suggestion.text !== undefined ? { text: suggestion.text } : {}),
        })
  const hasSeparator = /^\s/u.test(query.node.data.slice(query.end))
  const trailingSpace = hasSeparator ? "" : " "
  range.deleteContents()
  const space = trailingSpace ? document.createTextNode(trailingSpace) : null
  if (space) range.insertNode(space)
  range.insertNode(node)
  if (space) range.setStart(space, 1)
  else range.setStartAfter(node)
  range.collapse(true)
  selection?.removeAllRanges()
  selection?.addRange(range)
  placeCaretAfterToken(input, selection)
  input.focus({ preventScroll: true })
}

export type ComposerSelection = { anchor: number; focus: number }

// Use canonical text offsets so chip labels and their icons do not move the caret.
export function readSelection(input: HTMLElement): ComposerSelection | null {
  if (input instanceof HTMLTextAreaElement) {
    return document.activeElement === input
      ? {
          anchor:
            input.selectionDirection === "backward"
              ? input.selectionEnd
              : input.selectionStart,
          focus:
            input.selectionDirection === "backward"
              ? input.selectionStart
              : input.selectionEnd,
        }
      : null
  }
  const selection = window.getSelection()
  if (
    !selection?.anchorNode ||
    !selection.focusNode ||
    !input.contains(selection.anchorNode) ||
    !input.contains(selection.focusNode)
  )
    return null
  function offset(node: Node, position: number): number {
    const range = document.createRange()
    range.selectNodeContents(input)
    range.setEnd(node, position)
    const fragment = document.createElement("div")
    fragment.append(range.cloneContents())
    return getComposerText(readValue(fragment, false)).length
  }
  return {
    anchor: offset(selection.anchorNode, selection.anchorOffset),
    focus: offset(selection.focusNode, selection.focusOffset),
  }
}

export function restoreSelection(
  input: HTMLElement,
  selection: ComposerSelection | null,
): void {
  if (!selection) return
  if (input instanceof HTMLTextAreaElement) {
    input.setSelectionRange(
      Math.min(selection.anchor, selection.focus),
      Math.max(selection.anchor, selection.focus),
      selection.anchor > selection.focus ? "backward" : "forward",
    )
    return
  }
  function point(offset: number): [Node, number] {
    let remaining = offset
    for (const [index, node] of Array.from(input.childNodes).entries()) {
      const length =
        node instanceof HTMLElement && node.dataset.composerToken
          ? (
              node.dataset.text ??
              `${node.dataset.trigger ?? ""}${node.dataset.label ?? ""}`
            ).length
          : (node.textContent ?? "").length
      if (remaining <= length) {
        if (node instanceof Text) return [node, remaining]
        return [input, index + (remaining > 0 ? 1 : 0)]
      }
      remaining -= length
    }
    return [input, input.childNodes.length]
  }
  const [anchor, anchorOffset] = point(selection.anchor)
  const [focus, focusOffset] = point(selection.focus)
  window
    .getSelection()
    ?.setBaseAndExtent(anchor, anchorOffset, focus, focusOffset)
}

export type ComposerSnapshot = {
  value: ComposerValue
  selection: ComposerSelection | null
}
