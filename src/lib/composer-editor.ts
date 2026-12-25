/**
 * The composer's behaviour, without its look: `ComposerEditor` holds the
 * draft, the suggestion query and the highlighted suggestion, and
 * `ComposerPopover` places the suggestions.
 *
 * A browser edits a contenteditable element by itself, so while the user
 * writes, the page is ahead of the Model. `TrackComposer`, a mount on the
 * input, reports each edit with a growing `revision`. Once the args of the
 * mount come back with the latest one, its owner has answered: a page that
 * differs from the owner's draft is written over, keeping the selection.
 */
import {
  type ActiveQuery,
  closestToken,
  collapseAfter,
  ComposerItemValue,
  ComposerQuery,
  type ComposerSelection,
  ComposerTokenPart,
  ComposerTrigger,
  ComposerValue,
  createNodes,
  getComposerText,
  insertItem,
  insertText,
  isTextarea,
  readQuery,
  readRange,
  readSelection,
  readToken,
  readValue,
  removeQuery,
  restoreSelection,
  sameValue,
  selectedRange,
  suggestionsFor,
  textValue,
  writeValue
} from "#lib/composer-document"
import { Effect, Exit, Option, Queue, Schema, Scope, Stream } from "effect"
import { Command, Component, Mount, type Renderer, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { makeAutocompleteFilter, Popover, Positioning } from "effect/ui/kit"

const ChangeReason = Schema.Literals(["input", "selection", "history", "reset"])
type ChangeReason = typeof ChangeReason.Type

/** Why a draft changed: typing, a picked suggestion, undo or redo, or a reset. */
export interface ComposerChangeDetails {
  readonly reason: ChangeReason
}

const SettingsFields = {
  triggers: Schema.Array(ComposerTrigger),
  disabled: Schema.Boolean,
  readOnly: Schema.Boolean,
  submitDisabled: Schema.Boolean,
  allowEmpty: Schema.Boolean,
  submitOnEnter: Schema.Literals(["desktop", "always", "never"]),
  submitOnEmptySuggestions: Schema.Boolean,
  /** Picking an `"action"` item only reports it, and inserts no token. */
  reportsActions: Schema.Boolean
}
type Settings = Schema.Struct.Type<typeof SettingsFields>

/** A query as the Model holds it: without the text node it is in. */
const ShownQuery = Schema.Struct({ ...ComposerQuery.fields, spaceAfter: Schema.Boolean })
type ShownQuery = typeof ShownQuery.Type

const queryOf = ({ character, key, text }: ComposerQuery): ComposerQuery => ({ character, key, text })

const isLocked = (settings: Settings): boolean => settings.disabled || settings.readOnly

const canSubmitDraft = (settings: Settings, value: ComposerValue, composing: boolean): boolean =>
  !composing && !isLocked(settings) && !settings.submitDisabled &&
  (settings.allowEmpty || getComposerText(value).trim() !== "")

const shownSuggestions = (settings: Settings, query: ShownQuery | null, composing: boolean) => {
  const { open, ...suggestions } = suggestionsFor(settings.triggers, query, makeAutocompleteFilter().contains)
  return { ...suggestions, open: open && !composing && !isLocked(settings) }
}

const optionId = (listId: string, id: string): string => `${listId}-${encodeURIComponent(id)}`

/** The id of the suggestion an option stands for. */
const itemIdOf = (listId: string, option: Element | null): string | undefined =>
  option?.id.startsWith(`${listId}-`) === true ? decodeURIComponent(option.id.slice(listId.length + 1)) : undefined

const highlightedOf = (
  items: ReadonlyArray<ComposerItemValue>,
  enabledIds: ReadonlyArray<string>,
  highlighted: string | null
) => {
  const enabled = items.filter((item) => item.disabled !== true && enabledIds.includes(item.id))
  return { enabled, item: enabled.find((item) => item.id === highlighted) ?? enabled.at(0) }
}

/** Draws a token of the draft. Its content can hold components, but sends no messages. */
export type RenderComposerToken = (h: Html.H<never>, token: ComposerTokenPart) => View.Content<never>

const RenderToken = Schema.declare((u): u is RenderComposerToken => typeof u === "function")

const TokenProps = Schema.Struct({ token: ComposerTokenPart, render: RenderToken })
type TokenProps = typeof TokenProps.Type

const ComposerTokenView = Html.component({
  name: "ComposerTokenView",
  props: TokenProps,
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.props.render(h, h.props.token)
})

interface TokenTree {
  readonly scope: Scope.Closeable
  readonly root: Renderer.Root<null, never, TokenProps>
  readonly token: ComposerTokenPart
  render: RenderComposerToken
}

let tokenCount = 0

/**
 * Draws the tokens of an input. No view can hold them, as the browser moves
 * and removes them while it edits, so each is a small tree of its own.
 */
const tokenRenderer = (input: HTMLElement) => {
  const trees = new Map<HTMLElement, TokenTree>()
  const close = (element: HTMLElement, { scope }: TokenTree) => {
    trees.delete(element)
    Effect.runFork(Scope.close(scope, Exit.void))
  }
  return {
    draw: (render: RenderComposerToken) => {
      for (const [element, tree] of trees) {
        if (!input.contains(element)) close(element, tree)
      }
      for (const element of input.querySelectorAll<HTMLElement>("[data-composer-token]")) {
        const tree = trees.get(element)
        const token = tree?.token ?? readToken(element)
        const host = element.querySelector("[data-slot=composer-token-renderer]")
        if (tree?.render === render || token === undefined || host === null) continue
        if (tree !== undefined) {
          tree.render = render
          tree.root.setProps({ token, render })
          continue
        }
        const scope = Scope.makeUnsafe()
        const root = Effect.runSync(
          BrowserHost.mountEffect(ComposerTokenView, { token, render }, host, {
            head: false,
            key: String(++tokenCount)
          }).pipe(Scope.provide(scope))
        )
        trees.set(element, { scope, root, token, render })
      }
    },
    close: () => trees.forEach((tree, element) => close(element, tree))
  }
}

/**
 * Keeps the measured line height and padding on the scroll area, for its
 * `max-height`, and `data-multiline` on an adaptive composer whose draft
 * doesn't fit on one line beside the controls. Returns what measures again.
 */
const trackLayout = (input: HTMLElement, root: HTMLElement, signal: AbortSignal): () => void => {
  const view = input.ownerDocument.defaultView!
  const scroll = input.closest<HTMLElement>("[data-slot=composer-scroll-area]")
  const controls = new WeakSet<Element>()
  let frame: number | undefined
  const schedule = () => {
    frame ??= view.requestAnimationFrame(() => {
      frame = undefined
      measure()
    })
  }
  const resizes = new ResizeObserver(schedule)
  const measure = () => {
    // The groups themselves are observed: the row around them has no box beside a one-line draft.
    const groups = root.querySelectorAll(
      ":scope > [data-slot=composer-actions] > [data-slot=composer-action-group]"
    )
    for (const group of groups) {
      if (controls.has(group)) continue
      controls.add(group)
      resizes.observe(group)
    }
    const style = view.getComputedStyle(input)
    const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2
    const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)
    scroll?.style.setProperty("--composer-line-height", `${lineHeight}px`)
    scroll?.style.setProperty("--composer-input-padding", `${padding}px`)
    // Measured at the narrow, one-line width even once the controls are below. Otherwise a draft that
    // fits the full width but not the narrow one would switch back and forth.
    root.removeAttribute("data-multiline")
    if (root.dataset["layout"] !== "adaptive" || groups.length === 0) return
    if (Number.parseFloat(style.getPropertyValue("--composer-min-rows")) > 1) {
      root.setAttribute("data-multiline", "")
      return
    }
    const minHeight = input.style.getPropertyValue("min-height")
    const priority = input.style.getPropertyPriority("min-height")
    input.style.setProperty("min-height", "0px", "important")
    const { scrollHeight } = input
    input.style.setProperty("min-height", minHeight, priority)
    root.toggleAttribute("data-multiline", scrollHeight > lineHeight * 1.5 + padding)
  }
  measure()
  resizes.observe(input)
  resizes.observe(root)
  // Controls that come and go, and a changed `layout` or class.
  const mutations = new MutationObserver(schedule)
  mutations.observe(root, {
    attributes: true,
    attributeFilter: ["data-layout", "class"],
    childList: true,
    subtree: true
  })
  input.addEventListener("input", schedule, { signal })
  // Another font can wrap the draft otherwise at the same size of the input.
  input.ownerDocument.fonts.addEventListener("loadingdone", schedule, { signal })
  signal.addEventListener("abort", () => {
    if (frame !== undefined) view.cancelAnimationFrame(frame)
    resizes.disconnect()
    mutations.disconnect()
  })
  return schedule
}

const TrackComposerArgs = Schema.Struct({
  ...SettingsFields,
  rootId: Schema.String,
  listId: Schema.String,
  value: ComposerValue,
  defaultValue: ComposerValue,
  /** The last edit the draft's owner has answered. */
  revision: Schema.Finite,
  /** The `key` of the query the suggestions are drawn for. */
  queryKey: Schema.NullOr(Schema.String),
  highlighted: Schema.NullOr(Schema.String),
  renderToken: RenderToken
})
type TrackComposerArgs = typeof TrackComposerArgs.Type

const ComposerMessage = UiSchema.TaggedEnum({
  ChangedValue: { value: ComposerValue, reason: ChangeReason, revision: Schema.Finite },
  ChangedQuery: { query: Schema.NullOr(ShownQuery) },
  ChangedComposing: { composing: Schema.Boolean },
  ChangedHighlight: { id: Schema.NullOr(Schema.String) },
  ChangedOptions: { ids: Schema.Array(Schema.String), listed: Schema.Boolean },
  SelectedAction: { item: ComposerItemValue, query: ComposerQuery },
  Submitted: { value: ComposerValue },
  ClickedSubmit: { rootId: Schema.String },
  ClickedInsertTrigger: { rootId: Schema.String, character: Schema.String },
  ClickedReset: { rootId: Schema.String }
})
type ComposerMessage = typeof ComposerMessage.Type

interface Snapshot {
  readonly value: ComposerValue
  readonly selection: ComposerSelection | null
}

interface History {
  current: Snapshot
  past: Array<Snapshot>
  future: Array<Snapshot>
  /** The kind of the last edit, which one more of its kind soon after joins. */
  inputType: string
  timestamp: number
}

const freshHistory = (value: ComposerValue): History => ({
  current: { value, selection: null },
  past: [],
  future: [],
  inputType: "",
  timestamp: 0
})

const HISTORY_LIMIT = 100
const HISTORY_GROUP_MS = 1000

// Keeps the tokens of a copied draft, beside its plain text.
const CLIPBOARD_TYPE = "application/x-coss-composer"
const decodeCopied = Schema.decodeUnknownOption(Schema.fromJsonString(ComposerValue))

/** The tokens of a copied draft. One too large to draw at once is pasted as plain text. */
const readClipboard = (copied: string): Option.Option<ComposerValue> =>
  copied.length > 100_000 ? Option.none() : Option.filter(decodeCopied(copied), ({ length }) => length <= 1000)

// What a press in the frame is meant for, so it doesn't focus the input.
const interactive =
  "button, a, input, select, textarea, label, summary, [data-slot='composer-input'], [contenteditable], [role='button'], [role='combobox'], [role='menuitem'], [tabindex]:not([tabindex='-1'])"

/** The place in the page under the pointer. */
const rangeAt = (document: Document, { clientX, clientY }: DragEvent): Range | null => {
  // Older versions of Safari have only `caretRangeFromPoint`.
  const position = document.caretPositionFromPoint?.(clientX, clientY)
  if (!position) return document.caretRangeFromPoint?.(clientX, clientY) ?? null
  const range = document.createRange()
  range.setStart(position.offsetNode, position.offset)
  return range
}

interface Editor {
  readonly update: (args: TrackComposerArgs) => void
  readonly submit: () => void
  readonly reset: () => void
  readonly insertTrigger: (character: string) => void
  /** Closes the popup until the query changes. */
  readonly closePopup: () => void
  readonly close: () => void
}

// The editors in the page, by the id of their root, for the Commands below.
const editors = new Map<string, Editor>()

const openEditor = (
  input: HTMLElement,
  initial: TrackComposerArgs,
  send: (message: ComposerMessage) => void
): Editor => {
  const document = input.ownerDocument
  const view = document.defaultView!
  const root = input.closest<HTMLElement>(`#${CSS.escape(initial.rootId)}`)!
  const plain = isTextarea(input)
  const tokens = tokenRenderer(input)
  const listening = new AbortController()
  const { signal } = listening

  let args = initial
  /** The draft last reported, or last written. */
  let known = args.value
  let revision = args.revision
  let history = freshHistory(known)
  /** What the edit about to happen is, and the selection before it. */
  let pending: { readonly type: string; readonly selection: ComposerSelection | null } = { type: "", selection: null }
  /** Where the caret was when the input lost the focus. */
  let lastSelection: ComposerSelection | null = null
  /** The draft an input method started from, while it composes. */
  let composing: ComposerValue | null = null
  let query: ActiveQuery | null = null
  let dismissedKey: string | null = null
  let highlighted = args.highlighted

  const hasTrigger = (character: string) => args.triggers.some((trigger) => trigger.character === character)

  const isBusy = () => isLocked(args) || composing !== null

  const setQuery = (next: ActiveQuery | null) => {
    if (query?.key === next?.key) return
    query = next
    send(ComposerMessage.ChangedQuery({
      query: next === null ? null : { ...queryOf(next), spaceAfter: next.spaceAfter }
    }))
  }

  const updateQuery = () => {
    const next = !plain && !isBusy() && document.activeElement === input ? readQuery(input, args.triggers) : null
    if (next?.key !== dismissedKey) dismissedKey = null
    setQuery(dismissedKey === null ? next : null)
  }

  const dismiss = () => {
    dismissedKey = query?.key ?? null
    setQuery(null)
  }

  const highlight = (id: string | null) => {
    if (highlighted === id) return
    highlighted = id
    send(ComposerMessage.ChangedHighlight({ id }))
  }

  const closePopup = () => {
    dismiss()
    highlight(null)
  }

  /** The suggestions drawn in the composer that can be picked, in its list or beside it. */
  const enabledIds = (): ReadonlyArray<string> =>
    Array.from(
      root.querySelectorAll("[role=option]:not([data-disabled])"),
      (option) => itemIdOf(args.listId, option)
    ).filter((id) => id !== undefined)

  const suggestions = () => {
    const { items, open } = shownSuggestions(args, query, composing !== null)
    // A key pressed right after a letter can come before the options are drawn for it: go by the items then.
    const ids = query !== null && args.queryKey !== query.key ? items.map(({ id }) => id) : enabledIds()
    return { open, ...highlightedOf(items, ids, highlighted) }
  }

  const report = (value: ComposerValue, reason: ChangeReason) => {
    known = value
    send(ComposerMessage.ChangedValue({ value, reason, revision: ++revision }))
  }

  const remember = (value: ComposerValue, reason: ChangeReason) => {
    const { selection, type } = pending
    pending = { type: "", selection: null }
    const { current, inputType, timestamp } = history
    if (sameValue(current.value, value)) return
    const now = Date.now()
    const joins = reason === "input" && /^(insertText|deleteContent(Backward|Forward))$/.test(type) &&
      inputType === type && now - timestamp < HISTORY_GROUP_MS &&
      selection?.anchor === current.selection?.anchor && selection?.focus === current.selection?.focus
    if (!joins) history.past = [...history.past, { ...current, selection }].slice(-HISTORY_LIMIT)
    history.future = []
    history.current = { value, selection: readSelection(input) }
    history.inputType = type
    history.timestamp = now
  }

  /** Reports what an edit left in the input. */
  const publish = (reason: ChangeReason = "input") => {
    if (isBusy()) return
    const value = readValue(input)
    if (!plain) remember(value, reason)
    if (!sameValue(value, known)) report(value, reason)
    tokens.draw(args.renderToken)
    dismissedKey = null
    updateQuery()
  }

  /** Makes the page show the owner's draft, unless it hasn't answered the latest edit yet. */
  const reconcile = () => {
    if (composing !== null || args.revision !== revision) return
    known = plain ? textValue(getComposerText(args.value)) : args.value
    if (!sameValue(history.current.value, known)) {
      lastSelection = null
      history = freshHistory(known)
    }
    if (!sameValue(readValue(input), known)) {
      const selection = readSelection(input)
      writeValue(input, known)
      restoreSelection(input, selection)
      setQuery(null)
      dismissedKey = null
    }
    tokens.draw(args.renderToken)
  }

  const travel = (direction: "undo" | "redo") => {
    if (isBusy()) return
    const [from, to] = direction === "undo" ? [history.past, history.future] : [history.future, history.past]
    const snapshot = from.pop()
    if (snapshot === undefined) return
    to.push({ value: readValue(input), selection: readSelection(input) })
    history.current = snapshot
    history.inputType = ""
    writeValue(input, snapshot.value)
    restoreSelection(input, snapshot.selection)
    report(snapshot.value, "history")
    tokens.draw(args.renderToken)
    dismiss()
  }

  const pick = (item: ComposerItemValue) => {
    if (query === null) return
    const picked = query
    pending = { type: "selection", selection: readSelection(input) }
    const reports = item.type === "action" && args.reportsActions
    if (reports) removeQuery(picked)
    else insertItem(picked, item)
    publish("selection")
    dismissedKey = picked.key
    setQuery(null)
    if (reports) send(ComposerMessage.SelectedAction({ item, query: queryOf(picked) }))
    highlight(null)
  }

  const insertTrigger = (character: string) => {
    if (plain || isBusy() || !hasTrigger(character)) return
    const text = getComposerText(readValue(input))
    const selection = readSelection(input) ?? lastSelection ?? { anchor: text.length, focus: text.length }
    input.focus({ preventScroll: true })
    restoreSelection(input, selection)
    pending = { type: "trigger", selection }
    const start = Math.min(selection.anchor, selection.focus)
    const prefix = /\S$/u.test(text.slice(0, start)) ? " " : ""
    const suffix = /^\S/u.test(text.slice(Math.max(selection.anchor, selection.focus))) ? " " : ""
    insertText(input, `${prefix}${character}${suffix}`)
    const caret = start + prefix.length + character.length
    if (suffix !== "") restoreSelection(input, { anchor: caret, focus: caret })
    publish()
  }

  const canSubmit = () => canSubmitDraft(args, known, composing !== null)

  const performSubmit = () => {
    if (!canSubmit()) return
    dismiss()
    send(ComposerMessage.Submitted({ value: known }))
  }

  // As a press on a submit button would: a form validates its fields first.
  const submit = () => {
    if (!canSubmit()) return
    if (root instanceof view.HTMLFormElement) root.requestSubmit()
    else performSubmit()
  }

  const reset = () => {
    lastSelection = null
    history = freshHistory(args.defaultValue)
    dismiss()
    report(args.defaultValue, "reset")
  }

  const onSuggestionsKeyDown = (event: KeyboardEvent) => {
    const { enabled, item, open } = suggestions()
    if (!open) return
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      closePopup()
    } else if (event.key === "Tab" || (event.key === "Enter" && event.shiftKey)) {
      dismiss()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (item === undefined) return
      const step = event.key === "ArrowDown" ? 1 : -1
      const { id } = enabled[(enabled.indexOf(item) + step + enabled.length) % enabled.length] ?? item
      highlight(id)
      document.getElementById(optionId(args.listId, id))?.scrollIntoView({ block: "nearest" })
    } else if (event.key === "Enter" && (item !== undefined || !args.submitOnEmptySuggestions)) {
      event.preventDefault()
      if (item !== undefined) pick(item)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Safari doesn't set `isComposing` on the key that composes.
    if (event.defaultPrevented || composing !== null || event.isComposing || event.keyCode === 229) return
    onSuggestionsKeyDown(event)
    if (event.defaultPrevented) return
    const key = event.key.toLowerCase()
    if (
      !plain && (event.metaKey || event.ctrlKey) && !event.altKey &&
      (key === "z" || (event.ctrlKey && key === "y"))
    ) {
      event.preventDefault()
      travel(event.shiftKey || key === "y" ? "redo" : "undo")
    } else if (
      event.key === "Enter" && !event.shiftKey &&
      (args.submitOnEnter === "always" ||
        (args.submitOnEnter === "desktop" && view.matchMedia("(pointer: fine)").matches))
    ) {
      event.preventDefault()
      submit()
    }
  }

  const onBeforeInput = (event: InputEvent) => {
    if (plain || event.defaultPrevented) return
    if (isLocked(args) || event.inputType.startsWith("format")) event.preventDefault()
    else if (event.inputType === "historyUndo" || event.inputType === "historyRedo") {
      event.preventDefault()
      travel(event.inputType === "historyUndo" ? "undo" : "redo")
    } else if (composing === null) pending = { type: event.inputType, selection: readSelection(input) }
  }

  const onCompositionEnd = () => {
    const before = composing
    composing = null
    send(ComposerMessage.ChangedComposing({ composing: false }))
    // A draft its owner replaced meanwhile wins over what was composed.
    if (before !== null && sameValue(before, args.value)) publish()
    else reconcile()
  }

  const onCopy = (event: ClipboardEvent) => {
    if (event.defaultPrevented || plain) return
    const range = selectedRange(input)
    if (range === null || range.collapsed) return
    const value = readRange(range)
    event.clipboardData?.setData("text/plain", getComposerText(value))
    event.clipboardData?.setData(CLIPBOARD_TYPE, JSON.stringify(value))
    event.preventDefault()
    if (event.type !== "cut" || isBusy()) return
    pending = { type: "cut", selection: readSelection(input) }
    range.deleteContents()
    publish()
  }

  const onPaste = (event: ClipboardEvent) => {
    if (event.defaultPrevented || plain) return
    event.preventDefault()
    const range = selectedRange(input)
    if (isBusy() || range === null) return
    pending = { type: "paste", selection: readSelection(input) }
    const copied = readClipboard(event.clipboardData?.getData(CLIPBOARD_TYPE) ?? "")
    if (Option.isSome(copied)) {
      range.deleteContents()
      range.insertNode(createNodes(document, copied.value))
      collapseAfter(range)
    } else insertText(input, event.clipboardData?.getData("text/plain") ?? "")
    publish()
  }

  const onDrop = (event: DragEvent) => {
    if (event.defaultPrevented || plain) return
    event.preventDefault()
    const text = event.dataTransfer?.getData("text/plain") ?? ""
    const range = rangeAt(document, event)
    if (isBusy() || text === "" || range === null || !input.contains(range.startContainer)) return
    const token = closestToken(range.startContainer)
    if (token) range.selectNode(token)
    collapseAfter(range)
    input.focus({ preventScroll: true })
    pending = { type: "drop", selection: readSelection(input) }
    insertText(input, text)
    publish()
  }

  const focusFrom = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof view.Element) || args.disabled) return
    const control = event.target.closest(interactive)
    if (control !== null && control !== root && root.contains(control)) return
    if (event.type === "mousedown") event.preventDefault()
    input.focus()
  }

  const onPress = (event: MouseEvent) => {
    if (event.target instanceof view.Element && event.target.closest("[data-slot=composer-submit]") !== null) {
      // Focus stays in the input, so a phone's keyboard stays up from one message to the next.
      if (event.button === 0 && document.activeElement === input) event.preventDefault()
    } else if (event.type === "mousedown") focusFrom(event)
  }

  // Heard on its way up from the item, so a handler on the item itself can cancel it.
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof view.Element)) return
    const id = itemIdOf(args.listId, event.target.closest("[role=option]"))
    const { enabled, open } = suggestions()
    const item = enabled.find((item) => item.id === id)
    if (open && item !== undefined) pick(item)
    else focusFrom(event)
  }

  const listen = <K extends keyof HTMLElementEventMap>(
    node: HTMLElement,
    names: ReadonlyArray<K>,
    listener: (event: HTMLElementEventMap[K]) => void
  ) => names.forEach((name) => node.addEventListener(name, listener, { signal }))

  listen(input, ["focus"], () => {
    // Before `focusin`, while a drawer that moves its popup for the software keyboard still holds it in
    // place, so Safari doesn't scroll to an empty input's caret.
    if (!plain && !isBusy() && readValue(input).length === 0) document.getSelection()?.collapse(input, 0)
    updateQuery()
  })
  listen(input, ["keydown"], onKeyDown)
  listen(input, ["keyup"], (event) => {
    if (!event.defaultPrevented) updateQuery()
  })
  listen(input, ["blur"], () => {
    lastSelection = readSelection(input) ?? lastSelection
    dismissedKey = null
    setQuery(null)
  })
  listen(input, ["beforeinput"], onBeforeInput)
  listen(input, ["input"], () => publish())
  listen(input, ["compositionstart"], () => {
    pending = { type: "composition", selection: readSelection(input) }
    composing = known
    setQuery(null)
    send(ComposerMessage.ChangedComposing({ composing: true }))
  })
  listen(input, ["compositionend"], onCompositionEnd)
  listen(input, ["copy", "cut"], onCopy)
  listen(input, ["paste"], onPaste)
  listen(input, ["drop"], onDrop)
  document.addEventListener("selectionchange", () => {
    if (document.activeElement !== input || composing !== null) return
    lastSelection = readSelection(input)
    updateQuery()
  }, { signal })
  listen(root, ["pointerdown", "mousedown"], onPress)
  listen(root, ["click"], onClick)
  listen(root, ["submit"], (event) => {
    if (event.defaultPrevented || event.target !== root) return
    event.preventDefault()
    performSubmit()
  })
  input.closest("form")?.addEventListener("reset", (event) => {
    queueMicrotask(() => {
      if (!event.defaultPrevented && !signal.aborted) reset()
    })
  }, { signal })

  // The consumer may leave suggestions out, disable them or draw them beside the list.
  let lastOptions = ""
  const reportOptions = () => {
    const ids = enabledIds()
    const listed = root.querySelector(`#${CSS.escape(args.listId)}`) !== null
    const options = JSON.stringify([listed, ids])
    if (options === lastOptions) return
    lastOptions = options
    send(ComposerMessage.ChangedOptions({ ids, listed }))
  }
  const optionChanges = new MutationObserver(reportOptions)
  optionChanges.observe(root, {
    attributes: true,
    attributeFilter: ["id", "data-disabled"],
    childList: true,
    subtree: true
  })

  reconcile()
  reportOptions()
  const scheduleMeasure = trackLayout(input, root, signal)

  const editor: Editor = {
    update: (next) => {
      if (next.highlighted !== args.highlighted) highlighted = next.highlighted
      args = next
      if (query !== null && (isLocked(args) || !hasTrigger(query.character))) setQuery(null)
      reconcile()
      scheduleMeasure()
    },
    submit,
    reset,
    insertTrigger,
    closePopup,
    close: () => {
      listening.abort()
      optionChanges.disconnect()
      tokens.close()
      if (editors.get(initial.rootId) === editor) editors.delete(initial.rootId)
    }
  }
  editors.set(initial.rootId, editor)
  return editor
}

const TrackComposer = Mount.makeStream(
  "TrackComposer",
  { args: TrackComposerArgs },
  (input: HTMLElement, args, changes) =>
    Stream.callback<ComposerMessage>((queue) =>
      Effect.gen(function*() {
        const editor = yield* Effect.acquireRelease(
          Effect.sync(() => openEditor(input, args, (message) => Queue.offerUnsafe(queue, message))),
          (editor) => Effect.sync(editor.close)
        )
        yield* Stream.runForEach(changes, (next) => Effect.sync(() => editor.update(next))).pipe(Effect.forkScoped)
      })
    )
)

/** Runs `use` on the editor of a composer that is in the page. */
const withEditor = (rootId: string, use: (editor: Editor) => void) =>
  Effect.sync(() => {
    const editor = editors.get(rootId)
    if (editor !== undefined) use(editor)
    return Component.noop
  })

const InsertTrigger = Command.make(
  "InsertTrigger",
  { args: { rootId: Schema.String, character: Schema.String } },
  ({ character, rootId }) => withEditor(rootId, (editor) => editor.insertTrigger(character))
)
const SubmitDraft = Command.make(
  "SubmitDraft",
  { args: { rootId: Schema.String } },
  ({ rootId }) => withEditor(rootId, (editor) => editor.submit())
)
const ResetDraft = Command.make(
  "ResetDraft",
  { args: { rootId: Schema.String } },
  ({ rootId }) => withEditor(rootId, (editor) => editor.reset())
)
const DismissSuggestions = Command.make(
  "DismissSuggestions",
  { args: { rootId: Schema.String } },
  ({ rootId }) => withEditor(rootId, (editor) => editor.closePopup())
)

const ComposerEditorEvents = UiSchema.TaggedEnum({
  Updated: { value: ComposerValue, reason: ChangeReason },
  Submitted: { value: ComposerValue },
  ChangedQuery: { query: Schema.NullOr(ComposerQuery) },
  SelectedAction: { item: ComposerItemValue, query: ComposerQuery }
})

const flag = (on: boolean): "" | undefined => (on ? "" : undefined)

const idle = { revision: 0, query: null, composing: false, highlighted: null, options: [], listed: false }

/** The headless composer: its parts wire an input, a suggestion list and buttons to one draft. */
export const ComposerEditor = Html.component({
  name: "ComposerEditor",
  props: Schema.Struct({
    ...SettingsFields,
    value: Schema.optional(ComposerValue),
    defaultValue: ComposerValue
  }),
  model: Schema.Struct({
    /** The draft of a composer whose `value` isn't controlled. */
    value: ComposerValue,
    revision: Schema.Finite,
    query: Schema.NullOr(ShownQuery),
    composing: Schema.Boolean,
    highlighted: Schema.NullOr(Schema.String),
    /** The enabled suggestions that are drawn. */
    options: Schema.Array(Schema.String),
    /** Whether the list is drawn. */
    listed: Schema.Boolean
  }),
  message: ComposerMessage,
  events: ComposerEditorEvents,
  // The query and the edits in flight belong to the page as it is now.
  restore: ({ value }) => ({ value, ...idle })
}).make({
  init: ({ props }) => ({ value: props.defaultValue, ...idle }),
  update: {
    ChangedValue: ($, { reason, revision, value }) =>
      $.evolve({ revision, ...($.props.value === undefined ? { value } : {}) })
        .emit(ComposerEditorEvents.Updated({ value, reason })),
    ChangedQuery: ($, { query }) =>
      $.evolve({ query })
        .emit(ComposerEditorEvents.ChangedQuery({ query: query === null ? null : queryOf(query) })),
    ChangedComposing: ($, { composing }) => $.evolve({ composing }),
    ChangedHighlight: ($, { id }) => $.evolve({ highlighted: id }),
    ChangedOptions: ($, { ids, listed }) => $.evolve({ options: ids, listed }),
    SelectedAction: ($, { item, query }) => $.emit(ComposerEditorEvents.SelectedAction({ item, query })),
    Submitted: ($, { value }) => $.emit(ComposerEditorEvents.Submitted({ value })),
    ClickedSubmit: ($, { rootId }) => $.run(SubmitDraft.make({ rootId })),
    ClickedInsertTrigger: ($, { character, rootId }) => $.run(InsertTrigger.make({ rootId, character })),
    ClickedReset: ($, { rootId }) => $.run(ResetDraft.make({ rootId }))
  },
  parts: (p, model) => {
    const { defaultValue, value: controlled, ...settings } = p.props
    const { disabled, readOnly } = settings
    const value = controlled ?? model.value
    const rootId = p.id("root")
    const listId = p.id("list")
    const { items, open, status } = shownSuggestions(settings, model.query, model.composing)
    const listed = open && model.listed
    const { enabled, item: highlighted } = highlightedOf(items, model.options, model.highlighted)
    const suggests = settings.triggers.length > 0 && !model.composing && !isLocked(settings)
    const isEmpty = getComposerText(value) === ""
    const canSubmit = canSubmitDraft(settings, value, model.composing)
    return {
      /** Tells this composer's own components apart from another's in the same view. */
      id: p.id("composer"),
      rootId,
      value,
      isEmpty,
      canSubmit,
      disabled,
      readOnly,
      /** The active trigger's `status`. */
      status,
      /** Whether the suggestion popup shows. */
      open,
      /** The suggestions that match the query. */
      items,
      /** How many suggestions the shown list lets the user pick. */
      suggestionCount: listed ? enabled.length : 0,
      root: p.part(["form", "div"], (b) =>
        b.attrs({
          id: rootId,
          "data-swipe-ignore": "",
          "data-disabled": flag(disabled),
          "data-readonly": flag(readOnly)
        })),
      input: p.part(["div", "textarea"], (b, options: {
        readonly placeholder: string | undefined
        readonly renderToken: RenderComposerToken
      }) => {
        const shared = b
          .attrs({
            role: "textbox",
            tabindex: disabled ? "-1" : "0",
            "aria-multiline": "true",
            "aria-disabled": disabled ? "true" : undefined,
            "aria-readonly": readOnly ? "true" : undefined,
            "aria-placeholder": options.placeholder,
            "data-placeholder": options.placeholder
          })
          .onMount(TrackComposer({
            ...settings,
            rootId,
            listId,
            value,
            defaultValue,
            revision: model.revision,
            queryKey: model.query?.key ?? null,
            highlighted: highlighted?.id ?? null,
            renderToken: options.renderToken
          }))
        return b.tag === "textarea"
          ? shared.attrs({
            disabled: flag(disabled),
            readonly: flag(readOnly),
            ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder })
          })
          : shared.attrs({
            contenteditable: String(!isLocked(settings)),
            "data-empty": flag(isEmpty && !model.composing),
            "aria-autocomplete": suggests ? "list" : undefined,
            "aria-haspopup": suggests ? "listbox" : undefined,
            "aria-controls": listed ? listId : undefined,
            "aria-activedescendant": listed && highlighted !== undefined
              ? optionId(listId, highlighted.id)
              : undefined
          })
      }),
      list: p.part("div", (b) => b.attrs({ id: listId, role: "listbox", "aria-label": "Suggestions" })),
      item: p.part("button", (b, item: ComposerItemValue, itemDisabled: boolean) => {
        const isHighlighted = item.id === highlighted?.id
        return b
          .attrs({
            id: optionId(listId, item.id),
            role: "option",
            type: "button",
            tabindex: "-1",
            "aria-selected": `${isHighlighted}`,
            "data-highlighted": flag(isHighlighted),
            "data-disabled": flag(itemDisabled)
          })
          .disabled(itemDisabled)
          // Focus stays in the input.
          .on("mousedown", () => undefined, { preventDefault: "always" })
          .on(
            "pointermove",
            () => isHighlighted || itemDisabled ? undefined : ComposerMessage.ChangedHighlight({ id: item.id })
          )
      }),
      /** A button that submits the draft, when the composer lets it. */
      submit: p.part("button", (b) => b.attr("type", "button").on("click", ComposerMessage.ClickedSubmit({ rootId }))),
      /** A button that types a trigger's character at the caret, which opens its suggestions. */
      insertTrigger: p.part(
        "button",
        (b, character: string) =>
          b.attr("type", "button").on("click", ComposerMessage.ClickedInsertTrigger({ rootId, character }))
      ),
      /** A button that puts `defaultValue` back. */
      reset: p.part("button", (b) => b.attr("type", "button").on("click", ComposerMessage.ClickedReset({ rootId })))
    }
  }
})

const ComposerPopoverMessage = UiSchema.TaggedEnum({ RequestedClosePopover: {} })

/**
 * The suggestion popup: the kit's popover, placed against the frame. It leaves
 * the focus in the input, and it is no dialog to a screen reader, which the
 * input leads to the list in it. It is a component of its own because the
 * composer answers when the popover asks to close, and not the consumer.
 */
export const ComposerPopover = Html.component({
  name: "ComposerPopover",
  props: Schema.Struct({
    rootId: Schema.String,
    open: Schema.Boolean,
    keepMounted: Schema.optional(Schema.Boolean),
    ...Positioning.PositionerFields
  }),
  model: Schema.Null,
  message: ComposerPopoverMessage,
  restore: false
}).make({
  init: () => null,
  update: ($) => $.run(DismissSuggestions.make({ rootId: $.props.rootId })),
  parts: (p) => {
    const { rootId, ...props } = p.props
    return p.child(Popover, {
      props: { ...props, anchor: props.anchor ?? rootId, initialFocus: false },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => ComposerPopoverMessage.RequestedClosePopover(),
        Settled: () => undefined
      },
      parts: ({ popup, portal, positioner }) => ({
        popup: p.part(popup, (b) => b.attr("role", "presentation")),
        portal,
        positioner
      })
    })
  }
})
