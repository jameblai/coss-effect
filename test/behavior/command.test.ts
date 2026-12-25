import { Button } from "#ui/button"
import {
  commandDefaults,
  CommandDialogPopup,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut
} from "#ui/command"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Autocomplete, Dialog, DialogProps } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const commands = [
  { group: "Suggestions", label: "Linear", value: "linear" },
  { group: "Suggestions", label: "Figma", value: "figma" },
  { group: "Suggestions", label: "Slack", value: "slack" },
  { disabled: true, group: "Commands", label: "Clipboard History", value: "clipboard-history" },
  { group: "Commands", label: "Create Snippet", value: "create-snippet" },
  { group: "Commands", label: "Window Management", value: "window-management" }
]

const Message = UiSchema.TaggedEnum({
  RequestedOpenPalette: {},
  RequestedClosePalette: {},
  UpdatedQuery: { query: Schema.String },
  PickedCommand: { label: Schema.String },
  ClickedNextPage: {}
})

const Search = Html.ref("Palette.Search", "input")

const Palette = Html.component({
  name: "Palette",
  props: Schema.Struct({
    buttonFirst: Schema.optional(Schema.Boolean),
    keepMounted: DialogProps.fields.keepMounted,
    many: Schema.optional(Schema.Boolean),
    withoutTrigger: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, ran: Schema.String, page: Schema.Number }),
  message: Message
}).make({
  init: () => ({ open: false, query: "", ran: "", page: 1 }),
  update: {
    RequestedOpenPalette: ($) => $.evolve({ open: true, query: "" }),
    RequestedClosePalette: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    PickedCommand: ($, { label }) => $.evolve({ open: false, ran: label }),
    ClickedNextPage: ($) => $.evolve({ page: $.model.page + 1 }).run(HtmlCommand.focus(Search, () => Component.noop))
  },
  view: (h, model) =>
    Dialog(h, {
      props: { id: "palette", keepMounted: h.props.keepMounted, open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenPalette(),
        RequestedClose: () => Message.RequestedClosePalette(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          h.button.id("elsewhere").on("click", Message.RequestedOpenPalette()).children("Elsewhere"),
          h.props.withoutTrigger !== true && Button(h, {
            element: CommandDialogTrigger(h, dialog),
            variant: "outline"
          }).children("Open Command Palette"),
          h.p.id("ran").children(model.ran),
          Autocomplete(h, {
            props: {
              ...commandDefaults,
              items: h.props.many === true
                ? Array.from({ length: 40 }, (_, index) => ({
                  group: "Many",
                  label: `Command ${index + 1}`,
                  value: String(index)
                }))
                : commands,
              value: model.query
            },
            onEmit: {
              RequestedOpen: () => undefined,
              RequestedClose: () => undefined,
              Updated: ({ reason, value }) =>
                reason === "item-press"
                  ? Message.PickedCommand({ label: value })
                  : Message.UpdatedQuery({ query: value }),
              Highlighted: () => undefined,
              Settled: () => undefined
            },
            view: (command) =>
              h.div.children(
                CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
                  h.props.buttonFirst === true &&
                    h.button.id("next-page").on("click", Message.ClickedNextPage()).children("Next page"),
                  // A new input for each page of the palette.
                  h.div.key(String(model.page)).children(
                    CommandInput(h, command).attr("placeholder", "Search for commands...").ref(Search)
                  ),
                  CommandPanel(h).children(
                    CommandEmpty(h, command).children("No results found."),
                    CommandList(h, command, {
                      children: command.groups.flatMap((group) => [
                        CommandGroup(h, command, { group: group.key! }).children(
                          CommandGroupLabel(h, command, { group: group.key! }).children(group.key),
                          group.items.map((item) =>
                            CommandItem(h, command, { value: item.value }).children(
                              h.span.class("flex-1").children(item.label),
                              CommandShortcut(h).children("⌘K")
                            )
                          )
                        ),
                        CommandSeparator(h, command)
                      ])
                    })
                  ),
                  CommandFooter(h).children("Navigate")
                )
              )
          })
        )
    })
})

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
const all = (name: string) => Array.from(document.querySelectorAll<HTMLElement>(`[data-slot=${name}]`))
const popup = () => slot("command-dialog-popup")
const trigger = () => slot("command-dialog-trigger")!
const input = () => slot("autocomplete-input") as HTMLInputElement
const labels = () => all("command-item").map((item) => item.querySelector("span")!.textContent)
const item = (label: string) =>
  all("command-item").find((candidate) => candidate.querySelector("span")!.textContent === label)!
const highlighted = () =>
  all("command-item").filter((candidate) => candidate.hasAttribute("data-highlighted"))
    .map((candidate) => candidate.querySelector("span")!.textContent)
const ran = () => document.querySelector("#ran")!.textContent

const NotesMessage = UiSchema.TaggedEnum({
  RequestedOpenNote: { trigger: Schema.NullOr(Schema.String) },
  RequestedCloseNote: {}
})

/** Two triggers for one popup, which shows the one that opened it. */
const Notes = Html.component({
  name: "Notes",
  model: Schema.Struct({ open: Schema.Boolean, trigger: Schema.NullOr(Schema.String) }),
  message: NotesMessage
}).make({
  init: () => ({ open: false, trigger: null }),
  update: {
    RequestedOpenNote: ($, { trigger }) => $.evolve({ open: true, trigger }),
    RequestedCloseNote: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open, triggerId: model.trigger },
      onEmit: {
        RequestedOpen: ({ triggerId }) => NotesMessage.RequestedOpenNote({ trigger: triggerId }),
        RequestedClose: () => NotesMessage.RequestedCloseNote(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          CommandDialogTrigger(h, dialog, { element: h.button.id("first") }).children("First"),
          CommandDialogTrigger(h, dialog, { class: "underline", element: h.button.id("second") }).children("Second"),
          CommandDialogPopup(h, dialog)?.children(h.p.children(model.trigger), dialog.close(h.button).children("Done"))
        )
    })
})

describe("command", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const open = async () => {
    await userEvent.click(trigger())
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
  }
  const closed = () => vi.waitFor(() => expect(popup()).toBeNull())

  it("several triggers: it opens for the one pressed, and focus goes back there", async () => {
    mounted = await mount(Notes)
    const second = document.querySelector<HTMLElement>("#second.underline")!
    await userEvent.click(second)
    await vi.waitFor(() =>
      expect(document.querySelector("[data-slot=command-dialog-popup] p")?.textContent).toBe("second")
    )
    expect(second.hasAttribute("data-popup-open")).toBe(true)
    expect(document.getElementById("first")!.hasAttribute("data-popup-open")).toBe(false)
    await userEvent.click(document.querySelector("[data-slot=command-dialog-popup] button")!)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=command-dialog-popup]")).toBeNull())
    expect(document.activeElement).toBe(second)
  })

  it("opens with the input focused and the first command highlighted, laid out in the page", async () => {
    mounted = await mount(Palette)
    expect(popup()).toBeNull()
    await open()
    await vi.waitFor(() => expect(highlighted()).toEqual(["Linear"]))
    await vi.waitFor(() => expect(input().getAttribute("aria-activedescendant")).toBe(item("Linear").id))
    expect(popup()!.getAttribute("role")).toBe("dialog")
    expect(trigger().getAttribute("aria-expanded")).toBe("true")

    const box = popup()!.getBoundingClientRect()
    expect(box.width).toBeGreaterThan(300)
    expect(box.width).toBeLessThanOrEqual(576)
    expect(box.height).toBeLessThanOrEqual(420)
    expect(box.left + box.width / 2).toBeCloseTo(document.documentElement.clientWidth / 2, 0)
    expect(item("Slack").getBoundingClientRect().top).toBeGreaterThan(item("Linear").getBoundingClientRect().top)
    expect(slot("command-footer")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.bottom)
    expect(all("command-group").map((group) => group.getAttribute("aria-labelledby")))
      .toEqual(all("command-group-label").map((label) => label.id))
    // The line after the last group is hidden.
    expect(all("command-separator").map((line) => getComputedStyle(line).display)).toEqual(["block", "none"])
  })

  it("filters as the user types, dropping empty groups, and shows the empty message", async () => {
    mounted = await mount(Palette)
    await open()
    await userEvent.keyboard("ip")
    await vi.waitFor(() => expect(labels()).toEqual(["Clipboard History", "Create Snippet"]))
    expect(all("command-group-label").map((label) => label.textContent)).toEqual(["Commands"])
    await vi.waitFor(() => expect(highlighted()).toEqual(["Clipboard History"]))
    expect(slot("command-empty")!.getBoundingClientRect().height).toBe(0)

    await userEvent.keyboard("zz")
    await vi.waitFor(() => expect(slot("command-empty")!.textContent).toBe("No results found."))
    expect(labels()).toEqual([])
    expect(slot("command-empty")!.getBoundingClientRect().height).toBeGreaterThan(40)
    expect(slot("command-list")!.getBoundingClientRect().height).toBe(0)
    // Nothing to run: Enter leaves the palette as it is.
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(popup()).not.toBeNull()

    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}{Backspace}")
    await vi.waitFor(() => expect(labels()).toHaveLength(6))
    await vi.waitFor(() => expect(highlighted()).toEqual(["Linear"]))
  })

  it("moves with the arrow keys, wrapping at both ends, and runs a command with Enter", async () => {
    mounted = await mount(Palette)
    await open()
    await vi.waitFor(() => expect(highlighted()).toEqual(["Linear"]))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Figma"]))
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Window Management"]))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Linear"]))
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}")
    await closed()
    await vi.waitFor(() => expect(ran()).toBe("Slack"))
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))

    // It opens again from the start.
    await open()
    await vi.waitFor(() => expect(input().value).toBe(""))
    await vi.waitFor(() => expect(labels()).toHaveLength(6))
  })

  it("filters and runs the first match with Enter", async () => {
    mounted = await mount(Palette)
    await open()
    await userEvent.keyboard("sni")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Create Snippet"]))
    await userEvent.keyboard("{Enter}")
    await closed()
    await vi.waitFor(() => expect(ran()).toBe("Create Snippet"))
  })

  it("the pointer highlights a command, which stays when it leaves, and a click runs it", async () => {
    mounted = await mount(Palette)
    await open()
    await userEvent.hover(item("Linear"))
    await userEvent.hover(item("Slack"))
    await vi.waitFor(() => expect(highlighted()).toEqual(["Slack"]))
    await userEvent.hover(input())
    await mounted.settle()
    expect(highlighted()).toEqual(["Slack"])
    await userEvent.click(item("Figma"))
    await closed()
    await vi.waitFor(() => expect(ran()).toBe("Figma"))
  })

  it("a disabled command doesn't run", async () => {
    mounted = await mount(Palette)
    await open()
    expect(getComputedStyle(item("Clipboard History")).pointerEvents).toBe("none")
    await userEvent.keyboard("clip")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Clipboard History"]))
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(popup()).not.toBeNull()
    expect(ran()).toBe("")
  })

  it("closes with one Escape, with and without text, and on a press outside", async () => {
    mounted = await mount(Palette)
    await open()
    await userEvent.keyboard("{Escape}")
    await closed()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))

    await open()
    await userEvent.keyboard("lin")
    await vi.waitFor(() => expect(labels()).toEqual(["Linear"]))
    await userEvent.keyboard("{Escape}")
    await closed()

    await open()
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await closed()
    expect(ran()).toBe("")
  })

  // As when a shortcut opens it. With a trigger on the page, the kit gives focus to the trigger.
  it("focuses the input when a button comes first or the dialog stays mounted, and gives focus back", async () => {
    for (
      const props of [{ buttonFirst: true, withoutTrigger: true }, {
        buttonFirst: true,
        keepMounted: true,
        withoutTrigger: true
      }]
    ) {
      mounted = await mount(Palette, props)
      const elsewhere = document.querySelector<HTMLElement>("#elsewhere")!
      expect(document.activeElement).not.toBe(input())
      for (let round = 0; round < 2; round++) {
        await userEvent.click(elsewhere)
        await vi.waitFor(() => expect(document.activeElement).toBe(input()))
        await mounted.settle()
        expect(document.activeElement).toBe(input())
        await userEvent.keyboard("{Escape}")
        await vi.waitFor(() => expect(document.activeElement).toBe(elsewhere))
      }
      await mounted.unmount()
      mounted = undefined
    }
  })

  it("the input of another page of an open palette takes the focus from the update that draws it", async () => {
    mounted = await mount(Palette, { buttonFirst: true })
    await open()
    const first = input()
    await userEvent.click(document.querySelector("#next-page")!)
    await vi.waitFor(() => expect(input()).not.toBe(first))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    await userEvent.keyboard("sni")
    await vi.waitFor(() => expect(labels()).toEqual(["Create Snippet"]))
  })

  it("a long list scrolls to the highlighted command", async () => {
    mounted = await mount(Palette, { many: true })
    await open()
    const viewport = slot("scroll-area-viewport")!
    await vi.waitFor(() => expect(viewport.hasAttribute("data-has-overflow-y")).toBe(true))
    expect(popup()!.getBoundingClientRect().height).toBeLessThanOrEqual(420)
    await userEvent.keyboard("{ArrowUp}")
    await vi.waitFor(() => expect(highlighted()).toEqual(["Command 40"]))
    await vi.waitFor(() =>
      expect(item("Command 40").getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(viewport.getBoundingClientRect().bottom + 1)
    )
  })

  it("fades and scales its layers in and out, and leaves the page once they are at rest", async () => {
    mounted = await mount(Palette, {}, { motion: true })
    const ran = new Set<string>()
    const record = (event: TransitionEvent) =>
      ran.add(`${(event.target as HTMLElement).dataset["slot"]} ${event.propertyName}`)
    const everyLayer = ["command-dialog-backdrop opacity", "command-dialog-popup opacity", "command-dialog-popup scale"]
    const moved = () => everyLayer.filter((name) => ran.has(name))
    document.addEventListener("transitionrun", record)
    try {
      await userEvent.click(trigger())
      await vi.waitFor(() => expect(moved()).toEqual(everyLayer))
      await vi.waitFor(() => expect(popup()!.getAnimations()).toEqual([]))
      expect(getComputedStyle(popup()!)).toMatchObject({ opacity: "1", scale: "1" })
      expect(getComputedStyle(slot("command-dialog-backdrop")!).opacity).toBe("1")

      ran.clear()
      await userEvent.keyboard("{Escape}")
      await closed()
      expect(moved()).toEqual(everyLayer)
    } finally {
      document.removeEventListener("transitionrun", record)
    }
  })
})
