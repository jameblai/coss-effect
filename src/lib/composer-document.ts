/**
 * The composer's document model: the schemas of a draft, its suggestions and
 * the query the caret is in, and the functions that read them from the page
 * and write them back.
 *
 * In the page a draft is the value of a textarea, or the text and tokens in a
 * contenteditable element. A token is an uneditable `<span data-composer-token>`
 * that holds its fields as data attributes, so a copy the browser makes of it
 * is a token too. A selection is two offsets in the draft's plain text, so it
 * outlives the nodes it was in.
 */
import { Option, Schema } from "effect"
import type { View } from "effect/ui"

/** A picked mention or action in a draft. */
export const ComposerTokenPart = Schema.Struct({
  type: Schema.Literals(["mention", "action"]),
  id: Schema.String,
  label: Schema.String,
  /** The character that opened the suggestions the token was picked from. */
  trigger: Schema.String,
  /** A category of your own, such as `"person"` or `"team"`. */
  kind: Schema.optional(Schema.String),
  /** Opaque data kept with the token through editing, undo, copy and paste. */
  data: Schema.optional(Schema.String),
  /** What the token reads as in plain text, `trigger` and `label` when left out. */
  text: Schema.optional(Schema.String)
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
  /** Decides which items match the query's text: the ones whose label contains it unless set, all for `null`. */
  filter: Schema.optional(
    Schema.NullOr(
      Schema.declare((u): u is (item: ComposerItemValue, query: string) => boolean => typeof u === "function")
    )
  )
})
export type ComposerTrigger = typeof ComposerTrigger.Type

const textOf = (part: ComposerPart): string =>
  part.type === "text" ? part.text : part.text ?? `${part.trigger}${part.label}`

/** A draft as plain text. A token reads as its `text`, or as its trigger and label: `@Sam Rivera`. */
export const getComposerText = (value: ComposerValue): string => value.map(textOf).join("")

// Adjacent runs of text are one part, and empty ones none.
const pushPart = (parts: Array<ComposerPart>, part: ComposerPart): void => {
  const last = parts.at(-1)
  if (part.type !== "text") parts.push(part)
  else if (last?.type === "text") parts[parts.length - 1] = { type: "text", text: last.text + part.text }
  else if (part.text !== "") parts.push(part)
}

/** Plain text as a draft. */
export const textValue = (text: string): ComposerValue => text === "" ? [] : [{ type: "text", text }]

const normalized = (value: ComposerValue): ComposerValue => {
  const parts: Array<ComposerPart> = []
  for (const part of value) pushPart(parts, part)
  return parts
}

/** Whether two drafts are the same, however their text is split into parts. */
export const sameValue = (left: ComposerValue, right: ComposerValue): boolean => {
  const others = normalized(right)
  const parts = normalized(left)
  return parts.length === others.length && parts.every((part, index) => {
    const other = others[index]
    if (other === undefined) return false
    return part.type === "text" || other.type === "text"
      ? part.type === other.type && part.text === other.text
      : part.type === other.type && part.id === other.id && part.label === other.label &&
        part.trigger === other.trigger && part.kind === other.kind && part.data === other.data &&
        part.text === other.text
  })
}

const isText = (node: Node | null | undefined): node is Text => node?.nodeType === 3

const isHTMLElement = (node: Node | null | undefined): node is HTMLElement => node?.nodeType === 1

/** Whether the input is a textarea, whose draft is only plain text. */
export const isTextarea = (input: HTMLElement): input is HTMLTextAreaElement => input.tagName === "TEXTAREA"

/** The token a node is in, or is itself. */
export const closestToken = (node: Node | null): HTMLElement | null | undefined =>
  (isHTMLElement(node) ? node : node?.parentElement)?.closest<HTMLElement>("[data-composer-token]")

const decodeToken = Schema.decodeUnknownOption(ComposerTokenPart)

/** Reads an element written for a token. */
export const readToken = (node: Node): ComposerTokenPart | undefined =>
  isHTMLElement(node) && node.dataset["composerToken"] !== undefined
    ? Option.getOrUndefined(decodeToken({ ...node.dataset, type: node.dataset["composerToken"] }))
    : undefined

const createToken = (document: Document, { type, ...fields }: ComposerTokenPart): HTMLElement => {
  const token = document.createElement("span")
  token.contentEditable = "false"
  token.dataset["composerToken"] = type
  for (const [name, value] of Object.entries(fields)) {
    if (value !== undefined) token.dataset[name] = value
  }
  // Read as the text beside the caret, whatever is drawn for the token.
  const fallback = document.createElement("span")
  fallback.dataset["slot"] = "composer-token-fallback"
  fallback.hidden = true
  fallback.textContent = textOf({ type, ...fields })
  const renderer = document.createElement("span")
  renderer.dataset["slot"] = "composer-token-renderer"
  token.append(fallback, renderer)
  return token
}

/** Draws a draft as text and token elements. */
export const createNodes = (document: Document, value: ComposerValue): DocumentFragment => {
  const fragment = document.createDocumentFragment()
  fragment.append(
    ...normalized(value).map((part) => part.type === "text" ? part.text : createToken(document, part))
  )
  return fragment
}

const isBlock = (node: Node | undefined): boolean => node?.nodeName === "DIV" || node?.nodeName === "P"

const readNodes = (root: Node, options: { readonly skipLastBreak: boolean }): ComposerValue => {
  const parts: Array<ComposerPart> = []
  const newline = () => pushPart(parts, { type: "text", text: "\n" })
  const visit = (parent: Node): void =>
    parent.childNodes.forEach((node, index, nodes) => {
      const isLast = index === nodes.length - 1
      const token = readToken(node)
      if (token !== undefined) parts.push(token)
      else if (isText(node)) pushPart(parts, { type: "text", text: node.data })
      else if (isHTMLElement(node) && node.tagName === "BR") {
        // Browsers end an empty line with a break that is no newline.
        if (!("composerPlaceholder" in node.dataset) && !(isLast && options.skipLastBreak)) newline()
      } else {
        if (isBlock(node) && index > 0 && nodes[index - 1]?.nodeName !== "BR") newline()
        visit(node)
        if (isBlock(node) && !isLast && !isBlock(nodes[index + 1])) newline()
      }
    })
  visit(root)
  return parts
}

/** Reads the draft in an input. */
export const readValue = (input: HTMLElement): ComposerValue =>
  isTextarea(input)
    ? textValue(input.value)
    : readNodes(input, { skipLastBreak: true })

/** Reads the part of a draft that a range covers. */
export const readRange = (range: Range): ComposerValue => readNodes(range.cloneContents(), { skipLastBreak: false })

export const writeValue = (input: HTMLElement, value: ComposerValue): void => {
  const text = getComposerText(value)
  if (isTextarea(input)) {
    input.value = text
    return
  }
  const nodes = createNodes(input.ownerDocument, value)
  // A browser shows no last line that is empty without a break in it.
  if (text.endsWith("\n")) {
    const placeholder = input.ownerDocument.createElement("br")
    placeholder.dataset["composerPlaceholder"] = ""
    nodes.append(placeholder)
  }
  input.replaceChildren(nodes)
}

/** The selected range, when all of it is in `input`. */
export const selectedRange = (input: HTMLElement): Range | null => {
  const selection = input.ownerDocument.getSelection()
  return selection !== null && selection.rangeCount > 0 && input.contains(selection.anchorNode) &&
      input.contains(selection.focusNode)
    ? selection.getRangeAt(0)
    : null
}

/** Puts the caret at the end of a range. */
export const collapseAfter = (range: Range): void => {
  range.collapse(false)
  const selection = range.startContainer.ownerDocument?.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}

/** Writes text over the selection, with the caret after it. */
export const insertText = (input: HTMLElement, text: string): void => {
  const range = selectedRange(input)
  if (range === null) return
  range.deleteContents()
  const node = input.ownerDocument.createTextNode(text.replace(/\r\n?/g, "\n"))
  range.insertNode(node)
  // The caret goes in the text and not after it: `readQuery` finds a query only in the text node the caret is in.
  range.selectNodeContents(node)
  collapseAfter(range)
}

/** The selection of an input, as offsets in the text of its draft. */
export interface ComposerSelection {
  readonly anchor: number
  readonly focus: number
}

export const readSelection = (input: HTMLElement): ComposerSelection | null => {
  const document = input.ownerDocument
  if (isTextarea(input)) {
    if (document.activeElement !== input) return null
    const { selectionDirection, selectionEnd, selectionStart } = input
    return selectionDirection === "backward"
      ? { anchor: selectionEnd, focus: selectionStart }
      : { anchor: selectionStart, focus: selectionEnd }
  }
  if (selectedRange(input) === null) return null
  const offsetOf = (node: Node | null, offset: number): number => {
    const range = document.createRange()
    range.selectNodeContents(input)
    range.setEnd(node ?? input, offset)
    return getComposerText(readRange(range)).length
  }
  const { anchorNode, anchorOffset, focusNode, focusOffset } = document.getSelection()!
  return { anchor: offsetOf(anchorNode, anchorOffset), focus: offsetOf(focusNode, focusOffset) }
}

export const restoreSelection = (input: HTMLElement, selection: ComposerSelection | null): void => {
  if (selection === null) return
  const { anchor, focus } = selection
  if (isTextarea(input)) {
    input.setSelectionRange(Math.min(anchor, focus), Math.max(anchor, focus), anchor > focus ? "backward" : "forward")
    return
  }
  const pointAt = (offset: number): readonly [Node, number] => {
    let remaining = offset
    for (const [index, node] of input.childNodes.entries()) {
      const token = readToken(node)
      const { length } = token === undefined ? node.textContent ?? "" : textOf(token)
      if (remaining <= length) return isText(node) ? [node, remaining] : [input, index + (remaining > 0 ? 1 : 0)]
      remaining -= length
    }
    return [input, input.childNodes.length]
  }
  input.ownerDocument.getSelection()?.setBaseAndExtent(...pointAt(anchor), ...pointAt(focus))
}

/** A query, with where it is in the page. */
export interface ActiveQuery extends ComposerQuery {
  readonly node: Text
  readonly start: number
  readonly end: number
  /** Whether the caret is after a space. */
  readonly spaceAfter: boolean
}

// Finds the query the caret is in, such as `sam r` in `Hi @sam r`: a trigger at the start of a word, then letters,
// digits, spaces and a little punctuation.
const findQuery = (text: string, caret: number, characters: ReadonlyArray<string>) => {
  let start = -1
  let character = ""
  for (const candidate of characters) {
    if (candidate.length > caret) continue
    const index = text.lastIndexOf(candidate, caret - candidate.length)
    if (index > start) {
      start = index
      character = candidate
    }
  }
  if (start < 0 || (start > 0 && !/\s/u.test(text.charAt(start - 1)))) return null
  const beforeCaret = text.slice(start + character.length, caret)
  if (/^\s/u.test(beforeCaret) || !/^[\p{L}\p{M}\p{N}\p{Zs}_.’'+-]*$/u.test(beforeCaret)) return null
  // The word the caret is in belongs to the query, and what follows it doesn't.
  const suffix = /^[\p{L}\p{M}\p{N}_.’'+-]*/u.exec(text.slice(caret))?.[0] ?? ""
  return {
    character,
    text: (beforeCaret + suffix).replace(/\p{Zs}+/gu, " ").trim(),
    start,
    end: caret + suffix.length,
    spaceAfter: suffix === "" && /\p{Zs}$/u.test(beforeCaret)
  }
}

const nodeIds = new WeakMap<Text, number>()
let nodeCount = 0

/** Finds the query the caret is in. */
export const readQuery = (input: HTMLElement, triggers: ReadonlyArray<ComposerTrigger>): ActiveQuery | null => {
  const selection = input.ownerDocument.getSelection()
  const node = selection?.anchorNode
  if (!selection?.isCollapsed || !isText(node) || !input.contains(node) || closestToken(node)) return null
  let caret = selection.anchorOffset
  // A paste and a removed token can leave one query in several text nodes.
  while (isText(node.previousSibling)) {
    caret += node.previousSibling.length
    node.insertData(0, node.previousSibling.data)
    node.previousSibling.remove()
  }
  while (isText(node.nextSibling)) {
    node.appendData(node.nextSibling.data)
    node.nextSibling.remove()
  }
  if (caret !== selection.anchorOffset) selection.collapse(node, caret)
  const query = findQuery(node.data, caret, triggers.map(({ character }) => character))
  if (query === null) return null
  const trigger = triggers.find(({ character }) => character === query.character)
  if (query.text.length > (trigger?.maxQueryLength ?? Infinity)) return null
  // Right after a token, the trigger is not at the start of a word.
  if (query.start === 0 && /\S$/u.test(node.previousSibling?.textContent ?? "")) return null
  if (!nodeIds.has(node)) nodeIds.set(node, ++nodeCount)
  return {
    ...query,
    node,
    key: `${nodeIds.get(node)}:${query.character}:${query.start}:${caret}:${query.text}`
  }
}

/** Takes a query out of the draft, with the caret where it was. */
export const removeQuery = ({ end, node, start }: ActiveQuery): Range => {
  const range = node.ownerDocument.createRange()
  range.setStart(node, start)
  range.setEnd(node, end)
  range.deleteContents()
  collapseAfter(range)
  return range
}

/** Writes a picked suggestion over its query, with a space after it and the caret after the space. */
export const insertItem = (query: ActiveQuery, item: ComposerItemValue): void => {
  const { data, id, kind, label, text, type = "mention" } = item
  const document = query.node.ownerDocument
  const node = type === "text"
    ? document.createTextNode(text ?? label)
    : createToken(document, { type, id, label, trigger: query.character, kind, data, text })
  const nodes = document.createDocumentFragment()
  nodes.append(node)
  if (!/^\s/u.test(query.node.data.slice(query.end))) nodes.append(" ")
  removeQuery(query).insertNode(nodes)
  document.getSelection()?.collapse(node.nextSibling, 1)
}

// Whether a label has more words after the query, so a space typed after it keeps the suggestions open.
const continuesPastQuery = (label: string, query: string): boolean => {
  const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/gu, " ").toLocaleLowerCase()
  return ` ${plain(label)}`.includes(` ${plain(query)} `)
}

/** The suggestions for a query, and whether there is something to show for it. */
export const suggestionsFor = (
  triggers: ReadonlyArray<ComposerTrigger>,
  query: (ComposerQuery & Pick<ActiveQuery, "spaceAfter">) | null,
  contains: (text: string, query: string) => boolean
): {
  readonly status: NonNullable<ComposerTrigger["status"]>
  readonly items: ReadonlyArray<ComposerItemValue>
  readonly open: boolean
} => {
  const trigger = triggers.find(({ character }) => character === query?.character)
  if (query === null || trigger === undefined) return { status: "ready", items: [], open: false }
  const { filter, itemsFor = query.text, queryKey = query.key, showEmpty, status = "ready" } = trigger
  const items = status !== "ready" || itemsFor !== query.text || queryKey !== query.key
    ? []
    : trigger.items.filter((item) =>
      filter === undefined ? contains(item.label, query.text) : filter === null || filter(item, query.text)
    )
  return {
    status,
    items,
    open: query.spaceAfter
      ? items.some((item) => continuesPastQuery(item.label, query.text))
      : items.length > 0 || showEmpty === true || status !== "ready"
  }
}
