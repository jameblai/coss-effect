import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  ComposerItemValue,
  ComposerList,
  type ComposerParts,
  ComposerPopup,
  ComposerQuery,
  ComposerStatus,
  ComposerSubmit,
  ComposerToken,
  type ComposerTrigger,
  ComposerValue,
  getComposerText,
  useComposerFilter
} from "#ui/composer"
import { drawerDefaults, DrawerPopup } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

// Long enough for a machine that is busy with other tests.
const until = <A>(check: () => A): Promise<A> => vi.waitFor(check, { timeout: 8000 })

const people: ReadonlyArray<ComposerItemValue> = [
  { id: "alex", label: "Alex Morgan", kind: "person", data: "42" },
  { id: "sam", label: "Sam Rivera", kind: "person" },
  { id: "samira", label: "Samira Costa", kind: "person", disabled: true },
  { id: "design team", label: "Design team", kind: "team" }
]
const actions: ReadonlyArray<ComposerItemValue> = [
  { id: "summarize", label: "Summarize", type: "action" },
  { id: "rewrite", label: "Rewrite", type: "action" }
]
const emoji: ReadonlyArray<ComposerItemValue> = [
  { id: "thumbsup", label: "thumbsup", text: "👍", type: "text" },
  { id: "thumbsdown", label: "thumbsdown", text: "👎", type: "text" },
  { id: "tada", label: "tada", text: "🎉", type: "text" }
]
const searchEmoji = (query: string) => query.length < 2 ? [] : emoji.filter((item) => item.label.startsWith(query))

const Message = UiSchema.TaggedEnum({
  EditedDraft: { value: ComposerValue, reason: Schema.String },
  SubmittedDraft: { value: ComposerValue },
  ChangedQuery: { query: Schema.NullOr(ComposerQuery) },
  PickedAction: { item: ComposerItemValue, query: ComposerQuery },
  ClickedReplace: { value: ComposerValue },
  PressedShiftEnter: {},
  ShiftClickedItem: { item: ComposerItemValue }
})

const Options = {
  layout: Schema.optional(Schema.Literals(["stacked", "adaptive"])),
  /** `"reject"` keeps the draft as it was, `"none"` leaves the composer its own draft. */
  owner: Schema.optional(Schema.Literals(["accept", "reject", "none"])),
  draft: Schema.optional(ComposerValue),
  textarea: Schema.optional(Schema.Boolean),
  div: Schema.optional(Schema.Boolean),
  handlesActions: Schema.optional(Schema.Boolean),
  handlesKeys: Schema.optional(Schema.Boolean),
  keepMounted: Schema.optional(Schema.Boolean),
  /** Draws the suggestions after the first two in the popup beside the list. */
  beside: Schema.optional(Schema.Boolean),
  chips: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  submitDisabled: Schema.optional(Schema.Boolean),
  allowEmpty: Schema.optional(Schema.Boolean),
  submitOnEnter: Schema.optional(Schema.Literals(["desktop", "always", "never"])),
  submitOnEmptySuggestions: Schema.optional(Schema.Boolean),
  loading: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  clears: Schema.optional(Schema.Boolean),
  /** Keeps the disabled send button in the tab order. */
  focusableSend: Schema.optional(Schema.Boolean)
}

const Chat = Html.component({
  name: "Chat",
  props: Schema.Struct(Options),
  model: Schema.Struct({
    draft: ComposerValue,
    emoji: Schema.Array(ComposerItemValue),
    log: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: ({ props }) => ({ draft: props.draft ?? [], emoji: [], log: [] }),
  update: {
    EditedDraft: ($, { reason, value }) =>
      $.evolve({
        ...($.props.owner === "reject" ? {} : { draft: value }),
        log: (log) => [...log, `edit ${reason}: ${getComposerText(value)}`]
      }),
    SubmittedDraft: ($, { value }) =>
      $.evolve({
        ...($.props.clears === false ? {} : { draft: [] }),
        log: (log) => [...log, `submit: ${getComposerText(value)}`]
      }),
    ChangedQuery: ($, { query }) =>
      $.evolve({
        emoji: query?.character === ":" ? searchEmoji(query.text) : [],
        log: (log) => [...log, `query: ${query === null ? "none" : query.character + query.text}`]
      }),
    PickedAction: ($, { item, query }) =>
      $.evolve({ log: (log) => [...log, `action: ${item.id} for ${query.character}${query.text}`] }),
    // Mentions the person and types the query again, to mention several.
    ShiftClickedItem: ($, { item: { id, label } }) =>
      $.evolve({
        draft: (draft) => [
          // The last part ends in the "@" the mention takes the place of.
          ...(draft.length > 1 ? [...draft.slice(0, -1), { type: "text" as const, text: " " }] : []),
          { type: "mention", id, label, trigger: "@" },
          { type: "text", text: " @" }
        ],
        log: (log) => [...log, `shift click: ${id}`]
      }),
    PressedShiftEnter: ($) => $.evolve({ log: (log) => [...log, "shift enter"] }),
    ClickedReplace: ($, { value }) => $.evolve({ draft: value })
  },
  view: (h, model) => {
    const { props } = h
    const triggers: ReadonlyArray<ComposerTrigger> = [
      { character: "@", items: people, status: props.loading === true ? "loading" : "ready" },
      { character: "/", items: actions, showEmpty: true },
      { character: ":", items: model.emoji, filter: null },
      { character: "#", items: people, filter: (item, query) => useComposerFilter().startsWith(item.label, query) }
    ]
    const drawItem = (composer: ComposerParts, item: ComposerItemValue) =>
      ComposerItem(h, composer, { value: item })
        .on("click", ({ shift }) => shift ? Message.ShiftClickedItem({ item }) : undefined, { preventDefault: true })
        .children(item.type === "text" ? `${item.text} :${item.label}:` : item.label)
    const composer = Composer(h, {
      ...(props.div === true ? { element: h.div } : {}),
      class: "max-w-xl",
      layout: props.layout,
      ...(props.owner === "none" ? { defaultValue: props.draft } : { value: model.draft, defaultValue: props.draft }),
      onValueChange: (value, { reason }) => Message.EditedDraft({ value, reason }),
      onSubmit: (value) => Message.SubmittedDraft({ value }),
      onQueryChange: (query) => Message.ChangedQuery({ query }),
      onAction: props.handlesActions === true
        ? (item, query) => Message.PickedAction({ item, query })
        : undefined,
      triggers,
      name: "message",
      disabled: props.disabled,
      readOnly: props.readOnly,
      submitDisabled: props.submitDisabled,
      allowEmpty: props.allowEmpty,
      submitOnEnter: props.submitOnEnter,
      submitOnEmptySuggestions: props.submitOnEmptySuggestions,
      children: (composer) => [
        ComposerInput(h, composer, {
          element: props.textarea === true
            ? h.textarea.attrs({ "aria-label": "Message", required: props.required === true ? "" : undefined })
            : props.handlesKeys === true
            ? h.div.attr("aria-label", "Message").on(
              "keydown",
              (event) => event.key === "Enter" && event.shift ? Message.PressedShiftEnter() : undefined,
              { preventDefault: true }
            )
            : h.div.attr("aria-label", "Message"),
          placeholder: "Write a message…",
          renderToken: props.chips === true
            ? (h, token) =>
              ComposerToken(h, {
                token,
                variant: "chip",
                icon: Icon(h, "dot", [["circle", { cx: "12", cy: "12", r: "4" }]])
              })
            : undefined
        }),
        ComposerPopup(h, composer, {
          keepMounted: props.keepMounted,
          children: [
            composer.status === "loading" && ComposerStatus(h).children("Searching…"),
            ComposerList(h, composer, {
              children: composer.items.slice(0, props.beside === true ? 2 : undefined)
                .map((item) => drawItem(composer, item))
            }),
            ...(props.beside === true ? composer.items.slice(2).map((item) => drawItem(composer, item)) : [])
          ]
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h).children(
            Button(h, { element: composer.insertTrigger(h.button, "@"), variant: "ghost" })
              .attr("aria-label", "Mention someone").children("@"),
            Button(h, { element: composer.reset(h.button), variant: "ghost", props: { disabled: composer.isEmpty } })
              .children("Reset")
          ),
          ComposerActionGroup(h, { align: "end" }).children(
            Button(h, { element: ComposerSubmit(h, composer, { focusableWhenDisabled: props.focusableSend }) })
              .children("Send")
          )
        )
      ]
    })
    return h.div.class("p-4 pt-96").children(
      props.div === true ? h.form.attr("id", "outer").children(composer) : composer,
      h.button.attr("id", "replace").on(
        "click",
        Message.ClickedReplace({
          value: [
            { type: "text", text: "Ask " },
            { type: "mention", id: "alex", label: "Alex Morgan", trigger: "@", kind: "person" },
            { type: "text", text: " today" }
          ]
        })
      ).children("Replace"),
      h.output(model.log.join("\n"))
    )
  }
})

const $ = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector)
const input = () => $("[data-slot=composer-input]")!
const frame = () => $("[data-slot=composer]")!
const popup = () => $("[data-slot=composer-popup]")
/** Whether the user sees the popup: one that is closing is out of sight before it is out of the page. */
const popupShown = () => popup()?.checkVisibility({ visibilityProperty: true }) === true
const send = () => $<HTMLButtonElement>("[data-slot=composer-submit]")!
const items = () => Array.from(document.querySelectorAll("[data-slot=composer-item]")).map((item) => item.textContent)
const highlighted = () => $("[data-slot=composer-item][data-highlighted]")?.textContent ?? null
const log = () => ($("output")?.textContent ?? "").split("\n").filter((line) => line !== "")
const edits = () => log().filter((line) => !line.startsWith("query"))
const draft = () => new FormData($<HTMLFormElement>("form")!).get("message")
const caret = () => {
  const selection = window.getSelection()!
  const range = document.createRange()
  range.selectNodeContents(input())
  range.setEnd(selection.anchorNode!, selection.anchorOffset)
  return range.toString()
}

describe("composer", { timeout: 60_000 }, () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    window.getSelection()?.removeAllRanges()
  })
  const start = async (props: typeof Chat.props.Type = {}, motion = false) => {
    mounted = await mount(Chat, props, { motion })
  }
  const type = async (keys: string) => {
    if (document.activeElement !== input()) await userEvent.click(input())
    await userEvent.keyboard(keys)
  }

  it("types, submits with Enter and the button, and keeps the focus", async () => {
    await start()
    expect(send().disabled).toBe(true)
    expect(input().hasAttribute("data-empty")).toBe(true)
    for (const message of ["first", "second"]) {
      await type(message)
      await until(() => expect(send().disabled).toBe(false))
      expect(input().hasAttribute("data-empty")).toBe(false)
      await userEvent.click(send())
      await until(() => expect(log().at(-1)).toBe(`submit: ${message}`))
      expect(document.activeElement).toBe(input())
      await until(() => expect(input().textContent).toBe(""))
    }
    await type("third{Enter}")
    await until(() => expect(log().at(-1)).toBe("submit: third"))
    await until(() => expect(input().textContent).toBe(""))
  })

  it("starts a new line with Shift and Enter, and in a composer that Enter doesn't submit", async () => {
    await start()
    await type("one{Shift>}{Enter}{/Shift}two")
    await until(() => expect(edits().at(-1)).toBe("two"))
    expect(log().filter((line) => line.startsWith("submit"))).toEqual([])
    expect(draft()).toBe("one\ntwo")
    await mounted!.unmount()

    await start({ submitOnEnter: "never" })
    await type("one{Enter}")
    await until(() => expect(draft()).toBe("one\n"))
    expect(log().some((line) => line.startsWith("submit"))).toBe(false)
    await mounted!.unmount()

    // Chromium on this machine has a fine pointer.
    await start({ submitOnEnter: "desktop" })
    await type("one{Enter}")
    await until(() => expect(log().at(-1)).toBe("submit: one"))
  })

  it("focuses the input for a press on the frame, and leaves the controls alone", async () => {
    await start()
    const box = $("[data-slot=composer-actions]")!.getBoundingClientRect()
    await userEvent.click($("[data-slot=composer-actions]")!, { position: { x: box.width / 2, y: box.height / 2 } })
    expect(document.activeElement).toBe(input())
    await userEvent.click($("[aria-label='Mention someone']")!)
    await until(() => expect(draft()).toBe("@"))
  })

  it("puts the caret in an empty input as it takes focus, before focusin", async () => {
    await start()
    window.getSelection()?.removeAllRanges()
    let ready = false
    input().addEventListener("focusin", () => {
      const selection = window.getSelection()
      ready = selection?.anchorNode === input() && selection.anchorOffset === 0 && selection.isCollapsed
    }, { once: true })
    input().focus()
    expect(ready).toBe(true)
    expect(input().textContent).toBe("")
  })

  it("keeps the caret of a draft that is focused again", async () => {
    await start({ draft: [{ type: "text", text: "existing draft" }] })
    input().focus()
    const text = input().firstChild!
    window.getSelection()!.setBaseAndExtent(text, 3, text, 3)
    input().blur()
    input().focus()
    expect(window.getSelection()!.anchorNode).toBe(text)
    expect(window.getSelection()!.anchorOffset).toBe(3)
    await mounted!.unmount()

    await start({ draft: [{ type: "text", text: "\n" }] })
    input().focus()
    input().innerHTML = "<div><br></div><div><br></div>"
    const secondLine = input().lastChild!
    window.getSelection()!.setBaseAndExtent(secondLine, 0, secondLine, 0)
    input().blur()
    input().focus()
    expect(window.getSelection()!.anchorNode).toBe(secondLine)
    expect(window.getSelection()!.anchorOffset).toBe(0)
  })

  it("mentions the highlighted person, over the frame, and drops the token as one character", async () => {
    await start()
    await type("Hi @")
    await until(() => expect(items()).toEqual(["Alex Morgan", "Sam Rivera", "Samira Costa", "Design team"]))
    await until(() => expect(highlighted()).toBe("Alex Morgan"))
    await until(() => {
      const box = popup()!.getBoundingClientRect()
      const anchor = frame().getBoundingClientRect()
      expect(box.width).toBeCloseTo(anchor.width, 0)
      expect(box.left).toBeCloseTo(anchor.left, 0)
      expect(box.bottom).toBeCloseTo(anchor.top - 4, 0)
    })
    expect(input().getAttribute("aria-controls")).toBe($("[role=listbox]")!.id)
    expect($("[role=listbox]")!.ariaLabel).toBe("Suggestions")
    // The input leads a screen reader to the list, not to a dialog around it.
    expect($("[data-slot=composer] [role=dialog]")).toBeNull()
    const active = () => document.getElementById(input().getAttribute("aria-activedescendant")!)?.textContent
    expect(active()).toBe("Alex Morgan")
    expect($("[data-slot=composer] > [role=status]")!.textContent).toBe(
      "3 suggestions available. Use the up and down arrow keys to navigate."
    )

    // The disabled one is skipped.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await until(() => expect(highlighted()).toBe("Design team"))
    expect(active()).toBe("Design team")
    await userEvent.keyboard("{ArrowDown}")
    await until(() => expect(highlighted()).toBe("Alex Morgan"))
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    await until(() => expect(highlighted()).toBe("Sam Rivera"))

    await userEvent.keyboard("{Enter}")
    await until(() => expect(popupShown()).toBe(false))
    await until(() => expect(edits().at(-1)).toBe("edit selection: Hi @Sam Rivera "))
    const token = $("[data-composer-token]")!
    expect(token.dataset).toMatchObject({ id: "sam", kind: "person", label: "Sam Rivera", trigger: "@" })
    await until(() => expect($("[data-slot=composer-token]")?.textContent).toBe("@Sam Rivera"))
    expect($("[data-slot=composer-token-fallback]")!.hidden).toBe(true)
    expect($("[data-slot=composer] > [role=status]")!.textContent).toBe("")

    await type("there")
    await until(() => expect(draft()).toBe("Hi @Sam Rivera there"))
    await userEvent.keyboard("{Backspace>7/}")
    await until(() => expect($("[data-composer-token]")).toBeNull())
    await until(() => expect(draft()).toBe("Hi "))
    expect(document.activeElement).toBe(input())
  })

  it("picks with the mouse, and highlights what it is over", async () => {
    await start()
    await type("@")
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.hover($("[data-slot=composer-item]:last-child")!)
    await until(() => expect(highlighted()).toBe("Design team"))
    await userEvent.click($("[data-slot=composer-item]:last-child")!)
    await until(() => expect(draft()).toBe("@Design team "))
    await until(() => expect(popupShown()).toBe(false))
    expect(document.activeElement).toBe(input())
  })

  it("takes the items drawn beside the list, by the mouse and the keys", async () => {
    await start({ beside: true })
    await type("@")
    await until(() => expect(items()).toHaveLength(4))
    const last = () => $("[data-slot=composer-popup] > [data-slot=composer-item]:last-child")!
    expect($("[data-slot=composer-list]")!.contains(last())).toBe(false)
    await until(() => expect($("[data-slot=composer] > [role=status]")!.textContent).toMatch(/^3 suggestions/))
    await userEvent.click(last())
    await until(() => expect(draft()).toBe("@Design team "))
    await until(() => expect(popupShown()).toBe(false))

    await type("@")
    await until(() => expect(highlighted()).toBe("Alex Morgan"))
    await userEvent.keyboard("{ArrowUp}")
    await until(() => expect(highlighted()).toBe("Design team"))
    expect(input().getAttribute("aria-activedescendant")).toBe(last().id)
    await userEvent.keyboard("{Enter}")
    await until(() => expect(draft()).toBe("@Design team @Design team "))
  })

  it("leaves a click the caller's item handled, to mention several", async () => {
    await start()
    await type("@")
    for (const [nth, mentions] of [[2, "@Sam Rivera @"], [1, "@Sam Rivera @Alex Morgan @"]] as const) {
      await until(() => expect(items()).toHaveLength(4))
      const item = $(`[data-slot=composer-item]:nth-child(${nth})`)!
      await userEvent.click(item, { modifiers: ["Shift"] })
      await until(() => expect(draft()).toBe(mentions))
      await mounted!.settle()
      // The item's own pick would have added a second token, or a space.
      expect(draft()).toBe(mentions)
      expect(document.activeElement).toBe(input())
      // The caret goes on after the "@" that was typed again, which opens its suggestions.
      const text = input().lastChild!
      window.getSelection()!.collapse(text, text.textContent!.length)
    }
    expect(log().filter((line) => line.startsWith("shift"))).toEqual(["shift click: sam", "shift click: alex"])
    expect(edits().filter((line) => line.startsWith("edit selection"))).toEqual([])
    // Without Shift the same item picks.
    await until(() => expect(items()).toHaveLength(4))
    await userEvent.click($("[data-slot=composer-item]:last-child")!)
    await until(() => expect(draft()).toBe("@Sam Rivera @Alex Morgan @Design team "))
    await until(() => expect(popupShown()).toBe(false))
  })

  it("keeps a closed popup in the page, out of sight, with `keepMounted`", async () => {
    await start({ keepMounted: true })
    for (const name of ["Alex Morgan", "Sam Rivera"]) {
      expect(popup()).not.toBeNull()
      expect(popupShown()).toBe(false)
      expect($("[data-slot=composer] > [role=status]")!.textContent).toBe("")
      await type("@")
      await until(() => expect(popupShown()).toBe(true))
      await until(() => expect(highlighted()).toBe("Alex Morgan"))
      await until(() =>
        expect(popup()!.getBoundingClientRect().bottom).toBeCloseTo(frame().getBoundingClientRect().top - 4, 0)
      )
      if (name === "Sam Rivera") await userEvent.keyboard("{ArrowDown}")
      await until(() => expect(highlighted()).toBe(name))
      await userEvent.keyboard("{Enter}")
      await until(() => expect(draft()).toContain(`@${name} `))
      await until(() => expect(popupShown()).toBe(false))
    }
  })

  it("filters by the query, over names with spaces", async () => {
    await start()
    await type("@sam")
    await until(() => expect(items()).toEqual(["Sam Rivera", "Samira Costa"]))
    const sam = $("[data-slot=composer-item]")!
    // A space keeps the list while a name goes on.
    await userEvent.keyboard(" ")
    await until(() => expect(draft()).toBe("@sam "))
    await mounted!.settle()
    expect(popupShown()).toBe(true)
    await userEvent.keyboard("riv")
    await until(() => expect(items()).toEqual(["Sam Rivera"]))
    await until(() => expect(highlighted()).toBe("Sam Rivera"))
    await userEvent.keyboard("{Backspace>7/}")
    await until(() => expect(items()).toHaveLength(4))
    // An item keeps its element while others come and go around it.
    expect($("[data-slot=composer-item]:nth-child(2)")).toBe(sam)
    await userEvent.keyboard("sam rivera ")
    await until(() => expect(popupShown()).toBe(false))
    // The trigger's own filter: only names that start with the query. "#" alone opens the popup for a moment.
    await userEvent.keyboard(" #riv")
    await until(() => expect(log().at(-1)).toBe("query: #riv"))
    await until(() => expect(popupShown()).toBe(false))
    await userEvent.keyboard("{Backspace>3/}des")
    await until(() => expect(items()).toEqual(["Design team"]))
  })

  it("closes for Escape, Tab, a press outside and a click on the input", async () => {
    await start()
    await type("@sa")
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.keyboard("{Escape}")
    await until(() => expect(popupShown()).toBe(false))
    expect(draft()).toBe("@sa")
    // The same query stays closed, and another one opens.
    await userEvent.keyboard("{Shift}")
    await mounted!.settle()
    expect(popupShown()).toBe(false)
    await userEvent.keyboard("m")
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.click($("output")!, { position: { x: 2, y: 2 } })
    await until(() => expect(popupShown()).toBe(false))

    await userEvent.click(input())
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.keyboard("{Tab}")
    await until(() => expect(popupShown()).toBe(false))
    // The suggestions are no tab stops.
    expect(document.activeElement).toBe($("[aria-label='Mention someone']"))
  })

  it("closes for a press on the frame, which keeps the focus", async () => {
    await start()
    await type("@sa")
    await until(() => expect(popupShown()).toBe(true))
    const actions = $("[data-slot=composer-actions]")!
    const { height, width } = actions.getBoundingClientRect()
    await userEvent.click(actions, { position: { x: width / 2, y: height / 2 } })
    await until(() => expect(popupShown()).toBe(false))
    expect(document.activeElement).toBe(input())
    await mounted!.settle()
    expect(popupShown()).toBe(false)
  })

  it("tells a screen reader what the input is", async () => {
    await start()
    const aria = () => {
      const { ariaAutoComplete, ariaDisabled, ariaHasPopup, ariaMultiLine, ariaPlaceholder, ariaReadOnly, role } =
        input()
      return { ariaAutoComplete, ariaDisabled, ariaHasPopup, ariaMultiLine, ariaPlaceholder, ariaReadOnly, role }
    }
    const textbox = { ariaMultiLine: "true", ariaPlaceholder: "Write a message…", role: "textbox" }
    const suggests = { ariaAutoComplete: "list", ariaHasPopup: "listbox" }
    const silent = { ariaAutoComplete: null, ariaHasPopup: null }
    expect(aria()).toEqual({ ...textbox, ...suggests, ariaDisabled: null, ariaReadOnly: null })
    await mounted!.unmount()
    await start({ readOnly: true })
    expect(aria()).toEqual({ ...textbox, ...silent, ariaDisabled: null, ariaReadOnly: "true" })
    await mounted!.unmount()
    await start({ disabled: true })
    expect(aria()).toEqual({ ...textbox, ...silent, ariaDisabled: "true", ariaReadOnly: null })
  })

  it("reports an action, or takes it as a token", async () => {
    await start({ handlesActions: true })
    await type("Please /sum{Enter}")
    await until(() => expect(log().at(-1)).toBe("action: summarize for /sum"))
    expect(draft()).toBe("Please ")
    expect($("[data-composer-token]")).toBeNull()
    // `showEmpty` keeps the popup with nothing to pick, and Enter does nothing.
    await userEvent.keyboard("/zzz")
    await until(() => expect(popupShown()).toBe(true))
    await until(() => expect(items()).toEqual([]))
    await until(() => expect(draft()).toBe("Please /zzz"))
    await userEvent.keyboard("{Enter}")
    await mounted!.settle()
    expect(draft()).toBe("Please /zzz")
    await mounted!.unmount()

    await start({ submitOnEmptySuggestions: true })
    await type("/sum{Enter}")
    await until(() => expect(draft()).toBe("/Summarize "))
    expect($("[data-composer-token]")!.dataset["composerToken"]).toBe("action")
    await userEvent.keyboard("/zzz")
    await until(() => expect(items()).toEqual([]))
    await userEvent.keyboard("{Enter}")
    await until(() => expect(log()).toContain("submit: /Summarize /zzz"))
  })

  it("shows a status while the items load", async () => {
    await start({ loading: true })
    await type("@al")
    await until(() => expect($("[data-slot=composer-status][role=status]")?.textContent).toBe("Searching…"))
    expect(items()).toEqual([])
    await userEvent.keyboard("{Enter}")
    await mounted!.settle()
    expect(log().some((line) => line.startsWith("submit"))).toBe(false)
  })

  describe("with items that insert text", () => {
    it("opens after a colon and two characters", async () => {
      await start()
      await type(":t")
      await until(() => expect(log().at(-1)).toBe("query: :t"))
      expect(items()).toEqual([])
      await userEvent.keyboard("h")
      await until(() => expect(items()).toEqual(["👍 :thumbsup:", "👎 :thumbsdown:"]))
    })

    it("stays closed inside times and URLs, and after a space", async () => {
      await start()
      for (
        const [keys, text] of [
          ["at 10:30", "at 10:30"],
          [" https://thumbs", "at 10:30 https://thumbs"],
          [" : th", "at 10:30 https://thumbs : th"]
        ] as const
      ) {
        await type(keys)
        await until(() => expect(draft()).toBe(text))
        await mounted!.settle()
        expect(items()).toEqual([])
      }
    })

    it("moves with the arrows and inserts the character on Enter", async () => {
      await start()
      await type("nice :thu")
      await until(() => expect(highlighted()).toBe("👍 :thumbsup:"))
      for (
        const [key, item] of [
          ["{ArrowDown}", "👎 :thumbsdown:"],
          ["{ArrowDown}", "👍 :thumbsup:"],
          ["{ArrowUp}", "👎 :thumbsdown:"],
          ["{ArrowUp}", "👍 :thumbsup:"]
        ] as const
      ) {
        await userEvent.keyboard(key)
        await until(() => expect(highlighted()).toBe(item))
      }
      await userEvent.keyboard("{Enter}")
      await until(() => expect(items()).toEqual([]))
      await until(() => expect(draft()).toBe("nice 👍 "))
      expect(input().textContent).toBe("nice 👍 ")
      expect($("[data-composer-token]")).toBeNull()
      expect(caret()).toBe("nice 👍 ")
    })

    it("undoes and redoes", async () => {
      await start()
      await type(":tada")
      await until(() => expect(items()).toHaveLength(1))
      await userEvent.keyboard("{Enter}")
      await until(() => expect(draft()).toBe("🎉 "))
      await userEvent.keyboard("{Control>}z{/Control}")
      await until(() => expect(edits().at(-1)).toBe("edit history: :tada"))
      expect(caret()).toBe(":tada")
      // The query is back, and its suggestions with it.
      await until(() => expect(items()).toEqual(["🎉 :tada:"]))
      await userEvent.keyboard("{Control>}y{/Control}")
      await until(() => expect(edits().at(-1)).toBe("edit history: 🎉 "))
      await userEvent.keyboard("{Meta>}zz{/Meta}")
      await until(() => expect(draft()).toBe(""))
      await userEvent.keyboard("{Meta>}{Shift>}z{/Shift}{/Meta}")
      await until(() => expect(draft()).toBe(":tada"))
    })
  })

  it("undoes and redoes from the browser's menu, and takes no formatting", async () => {
    await start()
    await type("a")
    await until(() => expect(draft()).toBe("a"))
    const ask = (inputType: string) =>
      input().dispatchEvent(new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType }))
    // Handled here, so the browser's own history and markup stay out of it.
    expect(ask("historyUndo")).toBe(false)
    await until(() => expect(draft()).toBe(""))
    expect(ask("historyRedo")).toBe(false)
    await until(() => expect(draft()).toBe("a"))
    expect(ask("formatBold")).toBe(false)
  })

  it("types a trigger at the caret from a button, apart from the words around it", async () => {
    await start({ draft: [{ type: "text", text: "HelloWorld" }] })
    input().focus()
    window.getSelection()!.collapse(input().firstChild, 5)
    await mounted!.settle()
    await userEvent.click($("[aria-label='Mention someone']")!)
    await until(() => expect(draft()).toBe("Hello @ World"))
    expect(caret()).toBe("Hello @")
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.keyboard("al{Enter}")
    await until(() => expect(draft()).toBe("Hello @Alex Morgan World"))
  })

  it("leaves a key the caller's element handled", async () => {
    await start({ handlesKeys: true })
    await type("@sa{Shift>}{Enter}{/Shift}")
    await until(() => expect(log()).toContain("shift enter"))
    await mounted!.settle()
    expect(draft()).toBe("@sa")
    await until(() => expect(popupShown()).toBe(true))
    await userEvent.keyboard("{Enter}")
    await until(() => expect(draft()).toBe("@Sam Rivera "))
  })

  it("undoes an edit its owner doesn't take", async () => {
    await start({ draft: [{ type: "text", text: "fixed" }], owner: "reject" })
    await type("x")
    await until(() => expect(edits()).toHaveLength(1))
    await until(() => expect(input().textContent).toBe("fixed"))
  })

  it("shows a draft its owner replaces, and goes on from it", async () => {
    await start()
    await type("before")
    await userEvent.click($("#replace")!)
    await until(() => expect(input().textContent).toContain("today"))
    await until(() => expect($("[data-slot=composer-token]")?.textContent).toBe("@Alex Morgan"))
    input().focus()
    window.getSelection()!.collapse(input(), input().childNodes.length)
    await userEvent.keyboard("!")
    await until(() => expect(draft()).toBe("Ask @Alex Morgan today!"))
    // The replaced draft is where the history starts.
    await userEvent.keyboard("{Control>}zz{/Control}")
    await until(() => expect(draft()).toBe("Ask @Alex Morgan today"))
  })

  it("goes back to the default draft", async () => {
    const draftText: ComposerValue = [{ type: "text", text: "Dear " }]
    for (const owner of ["accept", "none"] as const) {
      await start({ draft: draftText, owner })
      await type("{End}all")
      await until(() => expect(input().textContent).toBe("Dear all"))
      await userEvent.click($("[data-slot=button]:nth-child(2)")!)
      await until(() => expect(edits().at(-1)).toBe("edit reset: Dear "))
      await until(() => expect(input().textContent).toBe("Dear "))
      await type("{End}all")
      await until(() => expect(input().textContent).toBe("Dear all"))
      ;(frame() as HTMLFormElement).reset()
      await until(() => expect(input().textContent).toBe("Dear "))
      await mounted!.unmount()
    }
  })

  it("keeps its own draft without a value, after submitting too", async () => {
    await start({ owner: "none" })
    await type("mine{Enter}")
    await until(() => expect(log().at(-1)).toBe("submit: mine"))
    expect(input().textContent).toBe("mine")
    expect(new FormData(frame() as HTMLFormElement).get("message")).toBe("mine")
  })

  it("draws chips with renderToken, and copies, cuts and pastes them", async () => {
    await start({ chips: true })
    await type("@alex")
    await until(() => expect(highlighted()).toBe("Alex Morgan"))
    await userEvent.keyboard("{Enter}")
    await until(() => expect($("[data-slot=composer-token][data-variant=chip]")).not.toBeNull())
    expect($("[data-slot=composer-token-label]")!.textContent).toBe("Alex Morgan")
    expect($("[data-slot=composer-token-icon] > svg")).not.toBeNull()

    window.getSelection()!.selectAllChildren(input())
    await userEvent.copy()
    window.getSelection()!.collapse(input(), input().childNodes.length)
    await userEvent.paste()
    await until(() => expect(draft()).toBe("@Alex Morgan @Alex Morgan "))
    await until(() => expect(document.querySelectorAll("[data-slot=composer-token]")).toHaveLength(2))
    expect(document.querySelectorAll<HTMLElement>("[data-composer-token]")[1]!.dataset["data"]).toBe("42")

    window.getSelection()!.selectAllChildren(input())
    await userEvent.cut()
    await until(() => expect(draft()).toBe(""))
    expect(input().hasAttribute("data-empty")).toBe(true)
    await userEvent.paste()
    await until(() => expect(document.querySelectorAll("[data-slot=composer-token]")).toHaveLength(2))
  })

  it("pastes and drops other content as plain text", async () => {
    await start()
    await type("ab")
    const data = new DataTransfer()
    data.setData("text/plain", "one\r\ntwo")
    data.setData("text/html", "<b>one</b>")
    window.getSelection()!.collapse(input().firstChild, 1)
    input().dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }))
    await until(() => expect(draft()).toBe("aone\ntwob"))
    expect(input().querySelector("b")).toBeNull()

    const box = input().getBoundingClientRect()
    const dropped = new DataTransfer()
    dropped.setData("text/plain", "> ")
    input().dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        clientX: box.left + 12,
        clientY: box.top + 10,
        dataTransfer: dropped
      })
    )
    await until(() => expect(draft()).toBe("> aone\ntwob"))
  })

  it("pastes a copied draft with its tokens, and one too large as plain text", async () => {
    await start()
    const paste = (value: ComposerValue) => {
      const data = new DataTransfer()
      data.setData("text/plain", "plain")
      data.setData("application/x-coss-composer", JSON.stringify(value))
      window.getSelection()!.selectAllChildren(input())
      input().dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }))
    }
    input().focus()
    paste([{ type: "mention", id: "alex", label: "Alex", trigger: "@" }])
    await until(() => expect(draft()).toBe("@Alex"))
    paste([{ type: "text", text: "a".repeat(100_000) }])
    await until(() => expect(draft()!.slice(0, 9)).toBe("plain"))
    paste([{ type: "mention", id: "alex", label: "Alex", trigger: "@" }])
    await until(() => expect(draft()).toBe("@Alex"))
    paste(Array.from({ length: 1001 }, () => ({ type: "text", text: "a" })))
    await until(() => expect(draft()).toBe("plain"))
  })

  it("drops text after a token, and not into it", async () => {
    await start({ draft: [{ type: "mention", id: "sam", label: "Sam Rivera", trigger: "@" }] })
    await until(() => expect($("[data-slot=composer-token]")).not.toBeNull())
    const box = $("[data-slot=composer-token]")!.getBoundingClientRect()
    const dataTransfer = new DataTransfer()
    dataTransfer.setData("text/plain", " hi")
    $("[data-slot=composer-token]")!.dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2,
        dataTransfer
      })
    )
    await until(() => expect(draft()).toBe("@Sam Rivera hi"))
    expect($("[data-composer-token]")!.textContent).not.toContain("hi")
  })

  it("shows the draft its owner replaced while an input method composed", async () => {
    await start()
    await type("a")
    const client = cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
    await client.send("Input.imeSetComposition", { text: "に", selectionStart: 1, selectionEnd: 1 })
    await until(() => expect(input().textContent).toBe("aに"))
    $("#replace")!.click()
    await until(() => expect(draft()).toBe("Ask @Alex Morgan today"))
    // The page stays as it is until the composition ends.
    expect(input().textContent).toBe("aに")
    await client.send("Input.insertText", { text: "日" })
    await until(() => expect($("[data-slot=composer-token]")?.textContent).toBe("@Alex Morgan"))
    expect(draft()).toBe("Ask @Alex Morgan today")
    expect(input().textContent).not.toContain("日")
  })

  it("leaves the text an input method composes alone, then takes it", async () => {
    await start()
    await type("a")
    const client = cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
    await client.send("Input.imeSetComposition", { text: "に", selectionStart: 1, selectionEnd: 1 })
    await until(() => expect(input().textContent).toBe("aに"))
    await until(() => expect(send().disabled).toBe(true))
    expect(draft()).toBe("a")
    await client.send("Input.insertText", { text: "日" })
    await until(() => expect(draft()).toBe("a日"))
    await until(() => expect(send().disabled).toBe(false))
  })

  it("edits a plain textarea, without suggestions", async () => {
    await start({ textarea: true, required: true })
    const area = input() as HTMLTextAreaElement
    expect(area.placeholder).toBe("Write a message…")
    await type("Hi @sa")
    await until(() => expect(draft()).toBe("Hi @sa"))
    expect(popup()).toBeNull()
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}m{Enter}")
    // The draft has two lines, and so has its entry in the log.
    await until(() => expect(log().slice(-2)).toEqual(["submit: Hi @sa", "m"]))
    await until(() => expect(area.value).toBe(""))
    expect(new FormData(frame() as HTMLFormElement).get("message")).toBe("")
    // A token reads as text.
    await userEvent.click($("#replace")!)
    await until(() => expect(area.value).toBe("Ask @Alex Morgan today"))
  })

  it("stands inside another form as a div", async () => {
    await start({ div: true })
    expect(frame().tagName).toBe("DIV")
    let submitted = 0
    $("#outer")!.addEventListener("submit", (event) => {
      event.preventDefault()
      submitted++
    })
    await type("note")
    await until(() => expect(new FormData($<HTMLFormElement>("#outer")!).get("message")).toBe("note"))
    await userEvent.click(send())
    await until(() => expect(log().at(-1)).toBe("submit: note"))
    expect(submitted).toBe(0)
    await type("other")
    await until(() => expect(draft()).toBe("other"))
    $<HTMLFormElement>("#outer")!.reset()
    await until(() => expect(edits().at(-1)).toBe("edit reset: "))
    await until(() => expect(input().textContent).toBe(""))
  })

  it("can't be edited or submitted while disabled or read-only", async () => {
    const text: ComposerValue = [{ type: "text", text: "sent" }]
    await start({ disabled: true, draft: text })
    expect(input().contentEditable).toBe("false")
    expect(input().tabIndex).toBe(-1)
    expect(send().disabled).toBe(true)
    expect(new FormData(frame() as HTMLFormElement).get("message")).toBeNull()
    await userEvent.click($("[data-slot=composer-actions]")!, { position: { x: 250, y: 5 }, force: true })
    expect(document.activeElement).not.toBe(input())
    await mounted!.unmount()

    await start({ readOnly: true, draft: text })
    await userEvent.click(input())
    expect(document.activeElement).toBe(input())
    await userEvent.keyboard("x{Enter}")
    await mounted!.settle()
    expect(input().textContent).toBe("sent")
    expect(log()).toEqual([])
    await mounted!.unmount()

    await start({ submitDisabled: true })
    await type("wait{Enter}")
    await until(() => expect(draft()).toBe("wait"))
    expect(send().disabled).toBe(true)
    expect(log().some((line) => line.startsWith("submit"))).toBe(false)
    await mounted!.unmount()

    await start({ allowEmpty: true })
    expect(send().disabled).toBe(false)
    await userEvent.click(send())
    await until(() => expect(log()).toEqual(["submit: "]))
  })

  it("submits by a button that can be focused while disabled", async () => {
    await start({ focusableSend: true })
    send().focus()
    expect(document.activeElement).toBe(send())
    await userEvent.keyboard("{Enter}")
    await mounted!.settle()
    expect(log()).toEqual([])
    await type("hello")
    await until(() => expect(send().hasAttribute("data-disabled")).toBe(false))
    send().focus()
    await userEvent.keyboard("{Enter}")
    await until(() => expect(log().at(-1)).toBe("submit: hello"))
  })

  it("moves the actions below an adaptive draft that needs a second line", async () => {
    await start({ layout: "adaptive" })
    await type("one")
    await until(() => expect(draft()).toBe("one"))
    await mounted!.settle()
    const actions = () => $("[data-slot=composer-action-group]:last-child")!.getBoundingClientRect()
    expect(frame().hasAttribute("data-multiline")).toBe(false)
    expect(actions().left).toBeGreaterThanOrEqual(input().getBoundingClientRect().right)
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}two")
    await until(() => expect(frame().hasAttribute("data-multiline")).toBe(true))
    expect(actions().top).toBeGreaterThanOrEqual(input().getBoundingClientRect().bottom)
    await userEvent.keyboard("{Enter}")
    await until(() => expect(frame().hasAttribute("data-multiline")).toBe(false))
  })

  it("scrolls a long draft inside the input", async () => {
    await start()
    await type("line{Shift>}{Enter>12/}{/Shift}end")
    await until(() => expect(draft()).toMatch(/end$/))
    const viewport = $("[data-slot=composer] [data-slot=scroll-area-viewport]")!
    await until(() => {
      // Eight rows of 20px, the input's padding and the padding above it.
      expect(viewport.clientHeight).toBe(8 * 20 + 8 + 8)
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
    })
  })

  it("doesn't swipe the drawer it is in", async () => {
    const DrawerMessage = UiSchema.TaggedEnum({ RequestedCloseDrawer: {} })
    const ChatDrawer = Html.component({
      name: "ChatDrawer",
      model: Schema.Struct({ open: Schema.Boolean }),
      message: DrawerMessage
    }).make({
      init: () => ({ open: true }),
      update: { RequestedCloseDrawer: ($) => $.evolve({ open: false }) },
      view: (h, model) =>
        Drawer(h, {
          props: { open: model.open, ...drawerDefaults() },
          onEmit: (event) => event._tag === "RequestedClose" ? DrawerMessage.RequestedCloseDrawer() : undefined,
          view: (drawer) =>
            DrawerPopup(h, drawer)?.children(
              h.div.attr("id", "above").class("h-20"),
              Composer(h, {
                class: "m-4",
                children: (composer) => [ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message") })]
              })
            ) ?? h.text("")
        })
    })
    mounted = await mount(ChatDrawer)
    const drawer = () => $("[data-slot=drawer-popup]")
    await until(() => expect(drawer()).not.toBeNull())
    await mounted.settle()
    const client = cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
    /** Drags the mouse 24px down from `(x, y)`, and checks whether that swipes the drawer. */
    const drag = async (x: number, y: number, swipes: boolean) => {
      const tab = window.frameElement!.getBoundingClientRect()
      const scale = tab.width / window.innerWidth
      const mouse = (type: string, dy: number, buttons: number) =>
        client.send("Input.dispatchMouseEvent", {
          type,
          x: tab.left + x * scale,
          y: tab.top + (y + dy) * scale,
          button: "left",
          buttons,
          clickCount: 1
        })
      await mouse("mousePressed", 0, 1)
      for (let dy = 1; dy <= 24; dy++) {
        await mouse("mouseMoved", dy, 1)
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      if (!swipes) await mounted!.settle()
      await until(() => expect(drawer()!.hasAttribute("data-swiping")).toBe(swipes))
      await mouse("mouseReleased", 24, 0)
      await until(() => expect(drawer()!.hasAttribute("data-swiping")).toBe(false))
    }
    const above = $("#above")!.getBoundingClientRect()
    const box = frame().getBoundingClientRect()
    await drag(above.left + above.width / 2, above.top + 20, true)
    // The frame's own padding, below the input.
    await drag(box.left + box.width / 2, box.bottom - 3, false)
  })

  it("fades the popup in, and takes it away at once", async () => {
    await start({}, true)
    input().focus()
    const ran: Array<string> = []
    const onRun = (event: TransitionEvent) => {
      if (event.target === popup()) ran.push(event.propertyName)
    }
    document.addEventListener("transitionrun", onRun)
    await userEvent.keyboard("@")
    await until(() => expect(ran).toEqual(["opacity"]))
    await until(() => expect(popup()!.getAnimations()).toEqual([]))
    expect(getComputedStyle(popup()!).opacity).toBe("1")
    await userEvent.keyboard("{Escape}")
    await until(() => expect(popup()).toBeNull())
    // It is hidden from its first frame of closing, so there is nothing to fade out.
    expect(ran).toEqual(["opacity"])
    document.removeEventListener("transitionrun", onRun)
  })
})
