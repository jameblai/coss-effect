import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, Dialog, DialogProps } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import {
  CommandCreateHandle,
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
  ClickedBefore: {}
})

const Palette = Html.component({
  name: "Palette",
  props: Schema.Struct({
    detached: Schema.optional(Schema.Boolean),
    buttonFirst: Schema.optional(Schema.Boolean),
    keepMounted: DialogProps.fields.keepMounted,
    inPage: Schema.optional(Schema.Boolean),
    many: Schema.optional(Schema.Boolean),
    withoutTrigger: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, ran: Schema.String, searches: Schema.Number }),
  message: Message
}).make({
  init: () => ({ open: false, query: "", ran: "", searches: 0 }),
  update: {
    RequestedOpenPalette: ($) => $.evolve({ open: true, query: "" }),
    RequestedClosePalette: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    ClickedBefore: ($) => $.evolve({ searches: $.model.searches + 1 }),
    PickedCommand: ($, { label }) => $.evolve({ open: false, ran: label })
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
            element: CommandDialogTrigger(
              h,
              h.props.detached === true
                ? CommandCreateHandle(h, {
                  id: "palette",
                  onPress: Message.RequestedOpenPalette(),
                  open: model.open
                })
                : dialog
            ),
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
                h.props.inPage === true && CommandInput(h, command).attr("aria-label", "In the page"),
                CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
                  h.props.buttonFirst === true && h.button.id("before").on("click", Message.ClickedBefore()).children("Before"),
                  // A new input each time, as when coming back from another page of the palette.
                  h.div.key(String(model.searches)).children(
                    CommandInput(h, command).attr("placeholder", "Search for commands...")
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
    for (const props of [{ buttonFirst: true, withoutTrigger: true }, { buttonFirst: true, keepMounted: true, withoutTrigger: true }]) {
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

  it("focuses an input that appears in an open dialog, or in the page", async () => {
    mounted = await mount(Palette, { buttonFirst: true })
    await open()
    const first = input()
    await userEvent.click(document.querySelector("#before")!)
    await vi.waitFor(() => expect(input()).not.toBe(first))
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
    await mounted.unmount()

    mounted = await mount(Palette, { inPage: true })
    await vi.waitFor(() => expect(document.activeElement).toBe(input()))
  })

  it("opens from a trigger drawn through a handle, and gives focus back to it", async () => {
    mounted = await mount(Palette, { detached: true })
    expect(trigger().getAttribute("aria-expanded")).toBe("false")
    await open()
    expect(trigger().getAttribute("aria-expanded")).toBe("true")
    await userEvent.keyboard("{Escape}")
    await closed()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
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

  it("marks the first and the last frames of the layers, and removes them after the exit transition", async () => {
    mounted = await mount(Palette, {}, { motion: true })
    const seen: Record<string, Array<string>> = { "command-dialog-backdrop": [], "command-dialog-popup": [] }
    const observer = new MutationObserver(() => {
      for (const [name, states] of Object.entries(seen)) {
        const layer = slot(name)
        const state = layer === null
          ? "gone"
          : ["data-open", "data-closed", "data-starting-style", "data-ending-style"]
            .filter((attribute) => layer.hasAttribute(attribute)).join(" ")
        if (states.at(-1) !== state) states.push(state)
      }
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    const animated = new Set<string>()
    const record = (event: TransitionEvent) =>
      animated.add(`${(event.target as HTMLElement).dataset["slot"]} ${event.propertyName}`)
    document.addEventListener("transitionrun", record)
    const everyLayer = ["command-dialog-backdrop opacity", "command-dialog-popup opacity", "command-dialog-popup scale"]
    const moved = () => everyLayer.filter((name) => animated.has(name))
    try {
      await userEvent.click(trigger())
      await vi.waitFor(() => expect(moved()).toEqual(everyLayer))
      await vi.waitFor(() => {
        expect(getComputedStyle(popup()!).opacity).toBe("1")
        expect(getComputedStyle(popup()!).scale).toBe("1")
        expect(getComputedStyle(slot("command-dialog-backdrop")!).opacity).toBe("1")
      })
      animated.clear()
      await userEvent.keyboard("{Escape}")
      await closed()
      expect(moved()).toEqual(everyLayer)
    } finally {
      document.removeEventListener("transitionrun", record)
      observer.disconnect()
    }
    const states = ["data-open data-starting-style", "data-open", "data-closed data-ending-style", "gone"]
    for (const name of Object.keys(seen)) expect(seen[name]).toEqual(states)
  })
})
