import { COMPOSER_CLIPBOARD_TYPE, parseComposerClipboard } from "#lib/composer-clipboard"
import {
  type ActiveQuery,
  ComposerItemValue,
  ComposerQuery,
  type ComposerSelection,
  type ComposerSnapshot,
  ComposerTokenPart,
  ComposerTrigger,
  ComposerValue,
  currentQuery,
  equalValue,
  getComposerText,
  getFilteredItems,
  hasVisibleItems,
  insertItem,
  insertPlainText,
  readSelection,
  readValue,
  restoreSelection,
  writeValue
} from "#lib/composer-document"
import { continuesPastQuery } from "#lib/composer-query"
import { Effect, Exit, Queue, Schema, Scope, Stream } from "effect"
import { Command, Component, Mount, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { makeAutocompleteFilter, Popover, Positioning } from "effect/ui/kit"

/**
 * The composer's behaviour, without its look: `ComposerEditor` holds the
 * draft, the suggestion query and the highlighted item, and `TrackComposer`,
 * a mount on the input, turns the browser's editing into its messages.
 */

// --- policy, shared by the component and the mount --------------------------------

const ChangeReason = Schema.Literals(["input", "selection", "history", "reset"])

/** Why a draft changed: typing, a picked suggestion, undo or redo, or a reset. */
export interface ComposerChangeDetails {
  readonly reason: typeof ChangeReason.Type
}

const SubmitOnEnter = Schema.Literals(["desktop", "always", "never"])

const Policy = {
  triggers: Schema.Array(ComposerTrigger),
  disabled: Schema.Boolean,
  readOnly: Schema.Boolean,
  submitDisabled: Schema.Boolean,
  allowEmpty: Schema.Boolean,
  submitOnEnter: SubmitOnEnter,
  submitOnEmptySuggestions: Schema.Boolean,
  /** Picking an `"action"` item only reports it, and inserts no token. */
  reportsActions: Schema.Boolean
}
type Policy = Schema.Struct.Type<typeof Policy>

/** A query as the Model holds it: without the text node it is in. */
const ShownQuery = Schema.Struct({ ...ComposerQuery.fields, spaceAfter: Schema.Boolean })
type ShownQuery = typeof ShownQuery.Type

const canSubmitDraft = (policy: Policy, value: ComposerValue, composing: boolean): boolean =>
  !composing && !policy.disabled && !policy.readOnly && !policy.submitDisabled &&
  (policy.allowEmpty || Boolean(getComposerText(value).trim()))

/** What the suggestion popup shows for a query. */
const suggestionsFor = (policy: Policy, query: ShownQuery | null, composing: boolean) => {
  const trigger = policy.triggers.find((item) => item.character === query?.character)
  const items = getFilteredItems(trigger, query, makeAutocompleteFilter().contains)
  const open = !composing && !policy.disabled && !policy.readOnly && query !== null &&
    (query.spaceAfter
      ? items.some((item) => continuesPastQuery(item.label, query.text))
      : hasVisibleItems(trigger, items))
  return { trigger, items, open }
}

const itemElementId = (listId: string, id: string): string => `${listId}-${encodeURIComponent(id)}`

/** The id of the suggestion an option stands for. */
const optionItemId = (listId: string, option: Element | null): string | undefined =>
  option?.id.startsWith(`${listId}-`) === true ? decodeURIComponent(option.id.slice(listId.length + 1)) : undefined

/** The ids of the suggestions drawn in the composer that can be picked, in its list or beside it. */
const enabledItemIds = (root: Element, listId: string): ReadonlyArray<string> =>
  Array.from(root.querySelectorAll("[role=option]:not([data-disabled])"))
    .map((option) => optionItemId(listId, option))
    .filter((id) => id !== undefined)

const highlightedOf = (
  items: ReadonlyArray<ComposerItemValue>,
  enabledIds: ReadonlyArray<string>,
  highlighted: string | null
) => {
  const enabled = items.filter((item) => item.disabled !== true && enabledIds.includes(item.id))
  return { enabled, item: enabled.find((item) => item.id === highlighted) ?? enabled[0] }
}

// --- tokens ------------------------------------------------------------------------

/** Draws a token of the draft. Its content can hold components, but sends no messages. */
export type RenderComposerToken = (h: Html.H<never>, token: ComposerTokenPart) => View.Content<never>

const RenderToken = Schema.declare((u): u is RenderComposerToken => typeof u === "function")

const ComposerTokenView = Html.component({
  name: "ComposerTokenView",
  props: Schema.Struct({ token: ComposerTokenPart, render: RenderToken }),
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.props.render(h, h.props.token)
})

let tokenCount = 0

interface TokenTree {
  readonly scope: Scope.Closeable
  setRender: ((render: RenderComposerToken) => void) | undefined
}

/** Draws tokens in elements the browser edits around, which no view can hold: each is a small tree of its own. */
class TokenRenderer {
  private readonly trees = new Map<HTMLElement, TokenTree>()
  private render: RenderComposerToken
  constructor(render: RenderComposerToken) {
    this.render = render
  }

  setRender(render: RenderComposerToken): void {
    if (render === this.render) return
    this.render = render
    for (const tree of this.trees.values()) tree.setRender?.(render)
  }

  sync(input: HTMLElement): void {
    const hosts = new Set(input.querySelectorAll<HTMLElement>("[data-slot=\"composer-token-renderer\"]"))
    for (const [host, tree] of this.trees) {
      if (hosts.has(host)) continue
      this.trees.delete(host)
      Effect.runFork(Scope.close(tree.scope, Exit.void))
    }
    for (const host of hosts) {
      if (!this.trees.has(host)) this.draw(host)
    }
  }

  clear(): void {
    for (const tree of this.trees.values()) Effect.runFork(Scope.close(tree.scope, Exit.void))
    this.trees.clear()
  }

  private draw(host: HTMLElement): void {
    const { composerToken, data, id, kind, label, text, trigger } = host.parentElement!.dataset
    const token: ComposerTokenPart = {
      type: composerToken === "action" ? "action" : "mention",
      id: id ?? "",
      label: label ?? "",
      trigger: trigger ?? "@",
      ...(kind ? { kind } : {}),
      ...(data !== undefined ? { data } : {}),
      ...(text !== undefined ? { text } : {})
    }
    // A copy the browser made of a drawn token comes with what the original drew.
    host.replaceChildren()
    const tree: TokenTree = { scope: Scope.makeUnsafe(), setRender: undefined }
    this.trees.set(host, tree)
    const render = this.render
    Effect.runFork(
      BrowserHost.mountEffect(ComposerTokenView, { token, render }, host, {
        head: false,
        key: String(++tokenCount)
      }).pipe(
        Effect.tap((root) =>
          Effect.sync(() => {
            tree.setRender = (next) => root.setProps({ token, render: next })
            if (this.render !== render) tree.setRender(this.render)
          })
        ),
        Scope.provide(tree.scope)
      )
    )
    const fallback = host.previousElementSibling
    if (fallback instanceof HTMLElement) fallback.hidden = true
  }
}

// --- layout ------------------------------------------------------------------------

/**
 * Keeps the measured line height and padding on the scroll area, for its
 * `max-height`, and `data-multiline` on an adaptive composer whose draft
 * doesn't fit on one line beside the controls.
 */
const trackLayout = (input: HTMLElement, signal: AbortSignal): () => void => {
  const window = input.ownerDocument.defaultView!
  const scroll = input.closest<HTMLElement>("[data-slot=\"composer-scroll-area\"]")
  if (scroll === null) return () => {}
  const frame = scroll.closest<HTMLElement>("[data-slot=\"composer\"]")
  const controls = new Set<HTMLElement>()
  let animationFrame: number | null = null
  const schedule = (): void => {
    if (animationFrame !== null || signal.aborted) return
    animationFrame = window.requestAnimationFrame(() => {
      animationFrame = null
      measure()
    })
  }
  const observer = new ResizeObserver(schedule)
  const measure = (): void => {
    // The groups themselves are observed: the row around them has no box beside a one-line draft.
    const nextControls = new Set(
      frame?.querySelectorAll<HTMLElement>(
        ":scope > [data-slot=\"composer-actions\"] > [data-slot=\"composer-action-group\"]"
      )
    )
    for (const control of controls) {
      if (nextControls.has(control)) continue
      observer.unobserve(control)
      controls.delete(control)
    }
    for (const control of nextControls) {
      if (controls.has(control)) continue
      observer.observe(control)
      controls.add(control)
    }
    const style = window.getComputedStyle(input)
    const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2
    const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)
    for (
      const [property, value] of [
        ["--composer-line-height", `${lineHeight}px`],
        ["--composer-input-padding", `${padding}px`]
      ] as const
    ) {
      if (scroll.style.getPropertyValue(property) !== value) scroll.style.setProperty(property, value)
    }
    if (frame === null || frame.dataset["layout"] !== "adaptive" || controls.size === 0) {
      frame?.removeAttribute("data-multiline")
      return
    }
    if (Number.parseFloat(style.getPropertyValue("--composer-min-rows")) > 1) {
      frame.toggleAttribute("data-multiline", true)
      return
    }
    // Measured at the narrow, one-line width even once the controls are below. Otherwise a draft that
    // fits the full width but not the narrow one would switch back and forth.
    frame.removeAttribute("data-multiline")
    const minHeight = input.style.getPropertyValue("min-height")
    const priority = input.style.getPropertyPriority("min-height")
    input.style.setProperty("min-height", "0px", "important")
    const contentHeight = input.scrollHeight
    if (minHeight) input.style.setProperty("min-height", minHeight, priority)
    else input.style.removeProperty("min-height")
    frame.toggleAttribute("data-multiline", contentHeight > lineHeight * 1.5 + padding)
  }
  measure()
  observer.observe(input)
  // Controls that come and go, and a changed `layout` or class.
  const mutations = new MutationObserver(schedule)
  if (frame !== null) {
    observer.observe(frame)
    mutations.observe(frame, { attributes: true, attributeFilter: ["data-layout", "class"], childList: true })
    const actions = frame.querySelector(":scope > [data-slot=\"composer-actions\"]")
    if (actions !== null) mutations.observe(actions, { childList: true })
  }
  input.addEventListener("input", schedule, { signal })
  window.addEventListener("resize", schedule, { signal })
  input.ownerDocument.fonts.addEventListener("loadingdone", schedule, { signal })
  signal.addEventListener("abort", () => {
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame)
    observer.disconnect()
    mutations.disconnect()
  })
  return schedule
}

// --- editing -----------------------------------------------------------------------

const EditorArgs = Schema.Struct({
  ...Policy,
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
type EditorArgs = typeof EditorArgs.Type

const ComposerMessage = UiSchema.TaggedEnum({
  ChangedValue: { value: ComposerValue, reason: ChangeReason, revision: Schema.Finite },
  ChangedQuery: { query: Schema.NullOr(ShownQuery) },
  ChangedComposing: { composing: Schema.Boolean },
  ChangedHighlight: { id: Schema.NullOr(Schema.String) },
  ChangedOptions: { ids: Schema.Array(Schema.String), listed: Schema.Boolean },
  SelectedAction: { item: ComposerItemValue, query: ComposerQuery },
  Submitted: { value: ComposerValue },
  MovedOverItem: { id: Schema.String },
  ClickedItem: { rootId: Schema.String, id: Schema.String },
  ClickedSubmit: { rootId: Schema.String },
  ClickedInsertTrigger: { rootId: Schema.String, character: Schema.String },
  ClickedReset: { rootId: Schema.String }
})
type ComposerMessage = typeof ComposerMessage.Type

interface History {
  current: ComposerSnapshot
  past: Array<ComposerSnapshot>
  future: Array<ComposerSnapshot>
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

const queryOf = ({ character, key, text }: ComposerQuery): ComposerQuery => ({ character, key, text })

// Controls a press inside the frame is meant for, so it doesn't focus the input.
const interactive =
  "button, a, input, select, textarea, label, summary, [data-slot='composer-input'], [contenteditable], [role='button'], [role='combobox'], [role='menuitem'], [tabindex]:not([tabindex='-1'])"

/**
 * The browser's side of one composer input. The page holds the draft while
 * the user edits it: each edit is reported with a growing `revision`, and
 * once the owner's answer to the latest one comes back in the args, a draft
 * that differs from it is written over, keeping the selection.
 */
class EditorController {
  private readonly input: HTMLElement
  private readonly document: Document
  private readonly send: (message: ComposerMessage) => void
  private readonly abort = new AbortController()
  private readonly tokens: TokenRenderer
  private readonly scheduleMeasure: () => void
  private args: EditorArgs
  /** The draft last reported, or last written. */
  private known: ComposerValue
  private revision: number
  private history: History
  private pending: { type: string; selection: ComposerSelection | null } = { type: "", selection: null }
  private lastSelection: ComposerSelection | null = null
  private composing = false
  private compositionValue: ComposerValue = []
  private ignoreCompositionInput = false
  private query: ActiveQuery | null = null
  private dismissedQuery: string | null = null
  private highlighted: string | null

  constructor(input: HTMLElement, args: EditorArgs, send: (message: ComposerMessage) => void) {
    this.input = input
    this.document = input.ownerDocument
    this.send = send
    this.args = args
    this.known = args.value
    this.revision = args.revision
    this.history = freshHistory(args.value)
    this.highlighted = args.highlighted
    this.tokens = new TokenRenderer(args.renderToken)
    this.reconcile()
    this.listen()
    this.scheduleMeasure = trackLayout(input, this.abort.signal)
  }

  close(): void {
    this.abort.abort()
    this.tokens.clear()
  }

  private get plain(): boolean {
    return this.input instanceof HTMLTextAreaElement
  }

  private get locked(): boolean {
    return this.args.disabled || this.args.readOnly
  }

  private get root(): HTMLElement | null {
    return this.input.closest<HTMLElement>(`#${CSS.escape(this.args.rootId)}`)
  }

  // --- the owner's side

  update(args: EditorArgs): void {
    if (args.highlighted !== this.args.highlighted) this.highlighted = args.highlighted
    this.args = args
    this.tokens.setRender(args.renderToken)
    if (
      this.query !== null &&
      (this.locked || !args.triggers.some((item) => item.character === this.query?.character))
    ) this.setQuery(null)
    this.reconcile()
    this.scheduleMeasure()
  }

  /** Makes the page show the owner's draft, unless it hasn't answered the latest edit yet. */
  private reconcile(): void {
    if (this.composing || this.args.revision !== this.revision) return
    const text = getComposerText(this.args.value)
    const expected: ComposerValue = !this.plain ? this.args.value : text ? [{ type: "text", text }] : []
    this.known = expected
    if (!equalValue(this.history.current.value, expected)) {
      this.lastSelection = null
      this.history = freshHistory(expected)
    }
    if (!equalValue(readValue(this.input), expected)) {
      const selection = readSelection(this.input)
      writeValue(this.input, expected)
      restoreSelection(this.input, selection)
      this.setQuery(null)
      this.dismissedQuery = null
    }
    this.tokens.sync(this.input)
  }

  private report(value: ComposerValue, reason: ComposerChangeDetails["reason"]): void {
    this.known = value
    this.send(ComposerMessage.ChangedValue({ value, reason, revision: ++this.revision }))
  }

  /** Reports what the user left in the input. */
  private publish(reason: ComposerChangeDetails["reason"] = "input"): void {
    if (this.composing || this.locked) return
    const next = readValue(this.input)
    if (!this.plain) {
      const history = this.history
      if (!equalValue(history.current.value, next)) {
        const before = this.pending
        const now = Date.now()
        const group = reason === "input" &&
          /^(insertText|deleteContentBackward|deleteContentForward)$/.test(before.type) &&
          history.inputType === before.type &&
          now - history.timestamp < 1000 &&
          before.selection?.anchor === history.current.selection?.anchor &&
          before.selection?.focus === history.current.selection?.focus
        if (!group) history.past.push({ ...history.current, selection: before.selection })
        if (history.past.length > 100) history.past.shift()
        history.future = []
        history.current = { value: next, selection: readSelection(this.input) }
        history.inputType = before.type
        history.timestamp = now
      }
      this.pending = { type: "", selection: null }
    }
    if (!equalValue(next, this.known)) this.report(next, reason)
    this.tokens.sync(this.input)
    this.dismissedQuery = null
    this.updateQuery()
  }

  // --- suggestions

  private setQuery(next: ActiveQuery | null): void {
    if (this.query?.key === next?.key && this.query?.node === next?.node) return
    this.query = next
    this.send(ComposerMessage.ChangedQuery({
      query: next === null ? null : { ...queryOf(next), spaceAfter: next.spaceAfter }
    }))
  }

  private readonly updateQuery = (): void => {
    const next = !this.composing && this.document.activeElement === this.input &&
        this.args.triggers.length > 0 && !this.locked && !this.plain
      ? currentQuery(this.input, this.args.triggers)
      : null
    if (!next || next.key !== this.dismissedQuery) this.dismissedQuery = null
    this.setQuery(next?.key === this.dismissedQuery ? null : next)
  }

  private dismiss(): void {
    this.dismissedQuery = this.query?.key ?? null
    this.setQuery(null)
  }

  /** Closes the popup for a press outside it, until the query changes. */
  closePopup(): void {
    this.dismiss()
    this.highlight(null)
  }

  private suggestions() {
    const { items, open } = suggestionsFor(this.args, this.query, this.composing)
    const { root } = this
    // A key pressed right after a letter can come before the options are drawn for it: go by the items then.
    const enabledIds = this.query !== null && this.args.queryKey !== this.query.key
      ? items.map((item) => item.id)
      : root === null
      ? []
      : enabledItemIds(root, this.args.listId)
    return { open, ...highlightedOf(items, enabledIds, this.highlighted) }
  }

  private highlight(id: string | null): void {
    if (this.highlighted === id) return
    this.highlighted = id
    this.send(ComposerMessage.ChangedHighlight({ id }))
  }

  /** Picks a suggestion that is shown and enabled. */
  pick(id: string): void {
    const { enabled, open } = this.suggestions()
    const item = enabled.find((item) => item.id === id)
    if (!open || item === undefined) return
    const key = this.query?.key ?? null
    this.insert(item)
    this.dismissedQuery = key
    this.setQuery(null)
    this.highlight(null)
  }

  private insert(item: ComposerItemValue): void {
    const query = this.query
    if (this.locked || this.composing || query === null || !this.input.contains(query.node)) return
    this.pending = { type: "selection", selection: readSelection(this.input) }
    if (item.type === "action" && this.args.reportsActions) {
      const range = this.document.createRange()
      range.setStart(query.node, query.start)
      range.setEnd(query.node, query.end)
      range.deleteContents()
      range.collapse(true)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      this.publish("selection")
      this.setQuery(null)
      this.send(ComposerMessage.SelectedAction({ item, query: queryOf(query) }))
      return
    }
    insertItem(this.input as HTMLDivElement, query, item)
    this.publish("selection")
    this.setQuery(null)
  }

  insertTrigger(character: string): void {
    const input = this.input
    if (
      this.plain || this.locked || this.composing ||
      !this.args.triggers.some((trigger) => trigger.character === character)
    ) return
    const text = getComposerText(readValue(input))
    const selection = readSelection(input) ?? this.lastSelection ?? { anchor: text.length, focus: text.length }
    input.focus({ preventScroll: true })
    restoreSelection(input, selection)
    const start = Math.min(selection.anchor, selection.focus)
    const end = Math.max(selection.anchor, selection.focus)
    const preceding = text.slice(0, start)
    const following = text.slice(end)
    const prefix = preceding && !/\s$/u.test(preceding) ? " " : ""
    const suffix = following && !/^\s/u.test(following) ? " " : ""
    this.pending = { type: "trigger", selection: readSelection(input) }
    insertPlainText(input, `${prefix}${character}${suffix}`)
    if (suffix) {
      const caret = start + prefix.length + character.length
      restoreSelection(input, { anchor: caret, focus: caret })
    }
    this.publish()
    this.lastSelection = readSelection(input)
  }

  // --- history, submission and reset

  private travel(direction: "undo" | "redo"): void {
    if (this.plain || this.locked || this.composing) return
    const history = this.history
    const source = direction === "undo" ? history.past : history.future
    const destination = direction === "undo" ? history.future : history.past
    const snapshot = source.pop()
    if (snapshot === undefined) return
    destination.push({ value: readValue(this.input), selection: readSelection(this.input) })
    history.current = snapshot
    history.inputType = ""
    writeValue(this.input, snapshot.value)
    restoreSelection(this.input, snapshot.selection)
    this.report(snapshot.value, "history")
    this.tokens.sync(this.input)
    this.dismiss()
  }

  private get canSubmit(): boolean {
    return canSubmitDraft(this.args, this.known, this.composing)
  }

  /** Submits as a press on a submit button would: a form validates its fields first. */
  submit(): void {
    if (!this.canSubmit) return
    const root = this.root
    if (root instanceof HTMLFormElement) root.requestSubmit()
    else this.performSubmit()
  }

  private performSubmit(): void {
    if (!this.canSubmit) return
    this.dismiss()
    this.send(ComposerMessage.Submitted({ value: this.known }))
  }

  reset(): void {
    const value = this.args.defaultValue
    this.lastSelection = null
    this.history = freshHistory(value)
    this.dismiss()
    this.report(value, "reset")
  }

  // --- events

  private listen(): void {
    const { signal } = this.abort
    const { document, input } = this
    const on = <K extends keyof HTMLElementEventMap>(name: K, listener: (event: HTMLElementEventMap[K]) => void) =>
      input.addEventListener(name, listener, { signal })

    // Before `focusin`, while a drawer that moves its popup for the software keyboard still holds it in
    // place, so Safari doesn't scroll to an empty input's caret.
    on("focus", () => {
      if (this.plain || this.locked || this.composing || readValue(input).length > 0) return
      document.getSelection()?.setBaseAndExtent(input, 0, input, 0)
    })
    on("focus", this.updateQuery)
    on("click", this.updateQuery)
    on("keydown", (event) => this.onKeyDown(event))
    on("keyup", (event) => {
      if (!event.defaultPrevented && !this.composing) this.updateQuery()
    })
    on("blur", () => {
      this.lastSelection = readSelection(input) ?? this.lastSelection
      this.dismissedQuery = null
      this.setQuery(null)
    })
    on("beforeinput", (event) => this.onBeforeInput(event))
    on("input", () => {
      if (!this.ignoreCompositionInput) this.publish()
    })
    on("compositionstart", () => {
      this.pending = { type: "composition", selection: readSelection(input) }
      this.composing = true
      this.compositionValue = this.known
      this.setQuery(null)
      this.send(ComposerMessage.ChangedComposing({ composing: true }))
    })
    on("compositionend", () => {
      this.composing = false
      this.send(ComposerMessage.ChangedComposing({ composing: false }))
      this.ignoreCompositionInput = true
      queueMicrotask(() => {
        this.ignoreCompositionInput = false
      })
      // A draft its owner replaced meanwhile wins over what was composed.
      if (equalValue(this.compositionValue, this.args.value)) this.publish()
      else this.reconcile()
    })
    on("copy", (event) => {
      this.copy(event)
    })
    on("cut", (event) => {
      const range = this.copy(event)
      if (range === null || this.locked || this.composing) return
      this.pending = { type: "cut", selection: readSelection(input) }
      range.deleteContents()
      this.publish()
    })
    on("paste", (event) => this.onPaste(event))
    on("drop", (event) => this.onDrop(event))
    document.addEventListener("selectionchange", () => {
      if (document.activeElement !== input || this.composing) return
      this.lastSelection = readSelection(input)
      this.updateQuery()
    }, { signal })

    const root = this.root
    root?.addEventListener("submit", (event) => {
      if (event.defaultPrevented || event.target !== root) return
      event.preventDefault()
      this.performSubmit()
    }, { signal })
    root?.addEventListener("pointerdown", (event) => this.onPressFrame(event, root), { signal })
    root?.addEventListener("mousedown", (event) => this.onPressFrame(event, root), { signal })
    root?.addEventListener("click", (event) => this.focusFrom(event, root), { signal })
    input.closest("form")?.addEventListener("reset", (event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented && !signal.aborted) this.reset()
      })
    }, { signal })
  }

  private onPressFrame(event: MouseEvent, root: HTMLElement): void {
    const submit = event.target instanceof Element ? event.target.closest("[data-slot=\"composer-submit\"]") : null
    if (submit !== null) {
      // Focus stays in the input, so a phone's keyboard stays up from one message to the next.
      if (event.button === 0 && this.document.activeElement === this.input) event.preventDefault()
    } else if (event.type === "mousedown") {
      this.focusFrom(event, root)
    }
  }

  private focusFrom(event: MouseEvent, root: HTMLElement): void {
    if (event.defaultPrevented || !(event.target instanceof Element)) return
    const target = event.target.closest(interactive)
    if (target !== null && target !== root && root.contains(target)) return
    if (this.input.matches(":disabled, [aria-disabled='true']")) return
    if (event.type === "mousedown") event.preventDefault()
    this.input.focus()
  }

  private onBeforeInput(event: InputEvent): void {
    if (this.plain || event.defaultPrevented) return
    if (this.locked || event.inputType.startsWith("format")) {
      event.preventDefault()
      return
    }
    if (event.inputType === "historyUndo" || event.inputType === "historyRedo") {
      event.preventDefault()
      this.travel(event.inputType === "historyUndo" ? "undo" : "redo")
    } else if (!this.composing) {
      this.pending = { type: event.inputType, selection: readSelection(this.input) }
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.composing || event.isComposing || event.keyCode === 229) return
    this.onSuggestionsKeyDown(event)
    if (event.defaultPrevented) return
    const key = event.key.toLowerCase()
    if (
      !this.plain && (event.metaKey || event.ctrlKey) && !event.altKey &&
      (key === "z" || (event.ctrlKey && key === "y"))
    ) {
      event.preventDefault()
      this.travel(event.shiftKey || key === "y" ? "redo" : "undo")
      return
    }
    const { submitOnEnter } = this.args
    if (
      event.key === "Enter" && !event.shiftKey &&
      (submitOnEnter === "always" ||
        (submitOnEnter === "desktop" && window.matchMedia("(pointer: fine)").matches))
    ) {
      event.preventDefault()
      this.submit()
    }
  }

  private onSuggestionsKeyDown(event: KeyboardEvent): void {
    const { enabled, item, open } = this.suggestions()
    if (!open) return
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      this.closePopup()
    } else if (event.key === "Tab" || (event.key === "Enter" && event.shiftKey)) {
      this.dismiss()
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (item === undefined) return
      const direction = event.key === "ArrowDown" ? 1 : -1
      const next = enabled[(enabled.indexOf(item) + direction + enabled.length) % enabled.length]
      if (next === undefined) return
      this.highlight(next.id)
      this.document.getElementById(itemElementId(this.args.listId, next.id))?.scrollIntoView({ block: "nearest" })
    } else if (event.key === "Enter") {
      if (enabled.length === 0 && this.args.submitOnEmptySuggestions) return
      event.preventDefault()
      if (item !== undefined) this.pick(item.id)
    }
  }

  // --- clipboard

  /** The selection's range, when it is all inside the input. */
  private selectedRange(collapsed: boolean): Range | null {
    const selection = window.getSelection()
    if (
      !selection?.rangeCount || (selection.isCollapsed && !collapsed) ||
      !this.input.contains(selection.anchorNode) || !this.input.contains(selection.focusNode)
    ) return null
    return selection.getRangeAt(0)
  }

  private copy(event: ClipboardEvent): Range | null {
    if (event.defaultPrevented || this.plain) return null
    const range = this.selectedRange(false)
    if (range === null) return null
    const fragment = this.document.createElement("div")
    fragment.append(range.cloneContents())
    const value = readValue(fragment, false)
    event.clipboardData?.setData("text/plain", getComposerText(value))
    event.clipboardData?.setData(COMPOSER_CLIPBOARD_TYPE, JSON.stringify(value))
    event.preventDefault()
    return range
  }

  private onPaste(event: ClipboardEvent): void {
    if (event.defaultPrevented || this.plain) return
    event.preventDefault()
    if (this.locked || this.composing) return
    this.pending = { type: "paste", selection: readSelection(this.input) }
    const pasted = parseComposerClipboard(event.clipboardData?.getData(COMPOSER_CLIPBOARD_TYPE) ?? "")
    if (pasted === null) {
      insertPlainText(this.input, event.clipboardData?.getData("text/plain") ?? "")
    } else {
      const range = this.selectedRange(true)
      if (range === null) return
      range.deleteContents()
      const fragment = this.document.createElement("div")
      writeValue(fragment, pasted)
      const nodes = Array.from(fragment.childNodes).filter((node) =>
        !(node instanceof HTMLElement && node.hasAttribute("data-composer-placeholder"))
      )
      const last = nodes.at(-1)
      for (const node of nodes.reverse()) range.insertNode(node)
      if (last !== undefined) range.setStartAfter(last)
      range.collapse(true)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
    this.publish()
  }

  private onDrop(event: DragEvent): void {
    if (event.defaultPrevented || this.plain) return
    event.preventDefault()
    if (this.locked || this.composing) return
    const text = event.dataTransfer?.getData("text/plain")
    if (!text) return
    const page = this.document as Document & {
      caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
      caretRangeFromPoint?: (x: number, y: number) => Range | null
    }
    const position = page.caretPositionFromPoint?.(event.clientX, event.clientY)
    const range = page.caretRangeFromPoint?.(event.clientX, event.clientY)
    const node = position?.offsetNode ?? range?.startContainer
    const offset = position?.offset ?? range?.startOffset
    if (node === undefined || offset === undefined || !this.input.contains(node)) return
    const token = (node instanceof Element ? node : node.parentElement)?.closest("[data-composer-token]")
    const selection = window.getSelection()
    if (token) {
      const afterToken = this.document.createRange()
      afterToken.setStartAfter(token)
      afterToken.collapse(true)
      selection?.removeAllRanges()
      selection?.addRange(afterToken)
    } else {
      selection?.collapse(node, offset)
    }
    this.input.focus({ preventScroll: true })
    this.pending = { type: "drop", selection: readSelection(this.input) }
    insertPlainText(this.input, text)
    this.publish()
  }
}

const controllers = new Map<string, EditorController>()

const TrackComposer = Mount.makeStream(
  "TrackComposer",
  { args: EditorArgs },
  (node: HTMLElement, args, changes) =>
    Stream.callback<ComposerMessage>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const controller = new EditorController(node, args, (message) => Queue.offerUnsafe(queue, message))
          controllers.set(args.rootId, controller)
          return controller
        }),
        (controller) =>
          Effect.sync(() => {
            controller.close()
            if (controllers.get(args.rootId) === controller) controllers.delete(args.rootId)
          })
      ).pipe(
        Effect.flatMap((controller) =>
          Effect.forkScoped(Stream.runForEach(changes, (next) => Effect.sync(() => controller.update(next))))
        )
      )
    )
)

/**
 * Reports which suggestions the composer draws, since the consumer may leave
 * some out, disable them or draw them beside the list, and which one is
 * clicked. The click is heard here, on its way up from the item, so a handler
 * on the item itself can cancel it.
 */
const TrackComposerOptions = Mount.makeStream(
  "TrackComposerOptions",
  { args: Schema.Struct({ rootId: Schema.String, listId: Schema.String }) },
  (root: HTMLElement, { listId, rootId }) =>
    Stream.callback<ComposerMessage>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          let last: string | undefined
          const report = (): void => {
            const ids = enabledItemIds(root, listId)
            const listed = root.querySelector(`#${CSS.escape(listId)}`) !== null
            const key = JSON.stringify([listed, ids])
            if (key === last) return
            last = key
            Queue.offerUnsafe(queue, ComposerMessage.ChangedOptions({ ids, listed }))
          }
          const click = (event: MouseEvent): void => {
            if (event.defaultPrevented || !(event.target instanceof Element)) return
            const id = optionItemId(listId, event.target.closest("[role=option]"))
            if (id !== undefined) Queue.offerUnsafe(queue, ComposerMessage.ClickedItem({ rootId, id }))
          }
          const observer = new MutationObserver(report)
          observer.observe(root, {
            attributes: true,
            attributeFilter: ["id", "data-disabled"],
            childList: true,
            subtree: true
          })
          root.addEventListener("click", click)
          report()
          return () => {
            observer.disconnect()
            root.removeEventListener("click", click)
          }
        }),
        (stop) => Effect.sync(stop)
      )
    )
)

/** Runs `use` on the editor of a composer that is in the page. */
const withEditor = (rootId: string, use: (editor: EditorController) => void) =>
  Effect.sync(() => {
    const editor = controllers.get(rootId)
    if (editor !== undefined) use(editor)
    return Component.noop
  })

const editorArgs = { rootId: Schema.String }

const PickSuggestion = Command.make(
  "PickSuggestion",
  { args: { ...editorArgs, id: Schema.String } },
  ({ id, rootId }) => withEditor(rootId, (editor) => editor.pick(id))
)
const InsertTrigger = Command.make(
  "InsertTrigger",
  { args: { ...editorArgs, character: Schema.String } },
  ({ character, rootId }) => withEditor(rootId, (editor) => editor.insertTrigger(character))
)
const SubmitDraft = Command.make(
  "SubmitDraft",
  { args: editorArgs },
  ({ rootId }) => withEditor(rootId, (editor) => editor.submit())
)
const ResetDraft = Command.make(
  "ResetDraft",
  { args: editorArgs },
  ({ rootId }) => withEditor(rootId, (editor) => editor.reset())
)
const DismissSuggestions = Command.make(
  "DismissSuggestions",
  { args: editorArgs },
  ({ rootId }) => withEditor(rootId, (editor) => editor.closePopup())
)

// --- the component -----------------------------------------------------------------

const ComposerEditorEvents = UiSchema.TaggedEnum({
  Updated: { value: ComposerValue, reason: ChangeReason },
  Submitted: { value: ComposerValue },
  ChangedQuery: { query: Schema.NullOr(ComposerQuery) },
  SelectedAction: { item: ComposerItemValue, query: ComposerQuery }
})

const flag = (on: boolean): "" | undefined => (on ? "" : undefined)

/** The headless composer: its parts wire an input, a suggestion list and buttons to one draft. */
export const ComposerEditor = Html.component({
  name: "ComposerEditor",
  props: Schema.Struct({
    ...Policy,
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
  restore: (model) => ({
    ...model,
    revision: 0,
    query: null,
    composing: false,
    highlighted: null,
    options: [],
    listed: false
  })
}).make({
  init: ({ props }) => ({
    value: props.defaultValue,
    revision: 0,
    query: null,
    composing: false,
    highlighted: null,
    options: [],
    listed: false
  }),
  update: {
    ChangedValue: ($, { reason, revision, value }) =>
      $.evolve({ revision, ...($.props.value === undefined ? { value } : {}) })
        .emit(ComposerEditorEvents.Updated({ value, reason })),
    ChangedQuery: ($, { query }) => {
      const same = query?.key === $.model.query?.key
      const next = $.evolve({ query })
      return same
        ? next
        : next.emit(ComposerEditorEvents.ChangedQuery({ query: query === null ? null : queryOf(query) }))
    },
    ChangedComposing: ($, { composing }) => $.evolve({ composing }),
    ChangedHighlight: ($, { id }) => $.evolve({ highlighted: id }),
    ChangedOptions: ($, { ids, listed }) => $.evolve({ options: ids, listed }),
    MovedOverItem: ($, { id }) => $.evolve({ highlighted: id }),
    SelectedAction: ($, { item, query }) => $.emit(ComposerEditorEvents.SelectedAction({ item, query })),
    Submitted: ($, { value }) => $.emit(ComposerEditorEvents.Submitted({ value })),
    ClickedItem: ($, { id, rootId }) => $.run(PickSuggestion.make({ rootId, id })),
    ClickedSubmit: ($, { rootId }) => $.run(SubmitDraft.make({ rootId })),
    ClickedInsertTrigger: ($, { character, rootId }) => $.run(InsertTrigger.make({ rootId, character })),
    ClickedReset: ($, { rootId }) => $.run(ResetDraft.make({ rootId }))
  },
  parts: (p, model) => {
    const { defaultValue, value: controlled, ...policy } = p.props
    const { disabled, readOnly } = policy
    const value = controlled ?? model.value
    const rootId = p.id("root")
    const listId = p.id("list")
    const { items, open, trigger } = suggestionsFor(policy, model.query, model.composing)
    const listed = open && model.listed
    const { enabled, item: highlighted } = highlightedOf(items, model.options, model.highlighted)
    const suggests = policy.triggers.length > 0 && !model.composing && !disabled && !readOnly
    const isEmpty = getComposerText(value) === ""
    const canSubmit = canSubmitDraft(policy, value, model.composing)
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
      status: trigger?.status ?? "ready",
      /** Whether the suggestion popup shows. */
      open,
      /** The suggestions that match the query. */
      items,
      /** The highlighted suggestion's id. */
      highlightedId: highlighted?.id,
      /** How many suggestions the shown list lets the user pick. */
      suggestionCount: listed ? enabled.length : 0,
      root: p.part(["form", "div"], (b) =>
        b.attrs({
          id: rootId,
          "data-swipe-ignore": "",
          "data-disabled": flag(disabled),
          "data-readonly": flag(readOnly)
        }).onMount(TrackComposerOptions({ rootId, listId }))),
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
            ...policy,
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
            contenteditable: String(!disabled && !readOnly),
            "data-empty": flag(isEmpty && !model.composing),
            "aria-autocomplete": suggests ? "list" : undefined,
            "aria-haspopup": suggests ? "listbox" : undefined,
            "aria-controls": listed ? listId : undefined,
            "aria-activedescendant": listed && highlighted !== undefined
              ? itemElementId(listId, highlighted.id)
              : undefined
          })
      }),
      list: p.part("div", (b) => b.attrs({ id: listId, role: "listbox", "aria-label": "Suggestions" })),
      item: p.part("button", (b, item: ComposerItemValue | undefined, itemDisabled: boolean) => {
        const isHighlighted = item !== undefined && item.id === highlighted?.id
        const option = b
          .attrs({
            id: item === undefined ? undefined : itemElementId(listId, item.id),
            role: "option",
            type: "button",
            tabindex: "-1",
            "aria-selected": isHighlighted ? "true" : "false",
            "data-highlighted": flag(isHighlighted),
            "data-disabled": flag(itemDisabled)
          })
          .disabled(itemDisabled)
          // Focus stays in the input.
          .on("mousedown", () => undefined, { preventDefault: "always" })
        return item === undefined || itemDisabled
          ? option
          : option.on("pointermove", () => isHighlighted ? undefined : ComposerMessage.MovedOverItem({ id: item.id }))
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
 * The suggestion popup: the kit's popover, placed against the frame. It leaves the focus in the input, and it
 * is no dialog to a screen reader, which is led to the list in it by the input. A component of its own, since
 * the popover asks to close by a message, which the composer answers and not the consumer.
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
