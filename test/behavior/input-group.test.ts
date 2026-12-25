import { SearchIcon, XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, InputGroupTextarea } from "#ui/input-group"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedQueryInput: { value: Schema.String },
  ClickedClearQuery: {},
  UpdatedNoteTextarea: { value: Schema.String }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ query: Schema.String, note: Schema.String, cleared: Schema.Number }),
  message: Message
}).make({
  init: () => ({ query: "Clear me", note: "", cleared: 0 }),
  update: {
    UpdatedQueryInput: ($, { value }) => $.evolve({ query: value }),
    ClickedClearQuery: ($) => $.evolve({ query: "", cleared: $.model.cleared + 1 }),
    UpdatedNoteTextarea: ($, { value }) => $.evolve({ note: value })
  },
  view: (h, model) =>
    h.div.class("flex w-80 flex-col gap-4").children(
      InputGroup(h).attr("id", "search").children(
        InputGroupInput(h, {
          props: { value: model.query },
          onUpdate: ({ value }) => Message.UpdatedQueryInput({ value })
        }).attrs({ "aria-label": "Search", type: "search" }),
        InputGroupAddon(h).children(SearchIcon(h)),
        model.query !== "" &&
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, { size: "icon-xs", variant: "ghost", onPress: Message.ClickedClearQuery() })
              .attr("aria-label", "Clear input")
              .children(XIcon(h))
          )
      ),
      InputGroup(h).attr("id", "note").children(
        InputGroupTextarea(h, {
          props: { value: model.note },
          onUpdate: ({ value }) => Message.UpdatedNoteTextarea({ value })
        }).attr("aria-label", "Note"),
        InputGroupAddon(h, { align: "block-end" }).children(
          InputGroupText(h).children(`${model.note.length}/280`)
        )
      ),
      InputGroup(h).attr("id", "url").children(
        InputGroupInput(h).attr("aria-label", "Url"),
        Popover(h, {
          props: { ...popoverDefaults, open: true },
          onEmit: () => undefined,
          view: (popover) =>
            InputGroupAddon(h, { align: "inline-end" }).children(
              Button(h, { element: PopoverTrigger(h, popover), size: "icon-xs" }).attr("aria-label", "About"),
              PopoverPopup(h, popover)?.children(h.p.attr("id", "about").children("Your site's address"))
            )
        })
      ),
      h.output.children(String(model.cleared))
    )
})

describe("input-group", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const search = () => document.querySelector<HTMLInputElement>("#search input")!
  const note = () => document.querySelector<HTMLTextAreaElement>("#note textarea")!

  it("lays the addons out beside the input", async () => {
    mounted = await mount(Example)
    const group = document.querySelector("#search")!.getBoundingClientRect()
    const icon = document.querySelector("#search [data-align=inline-start]")!.getBoundingClientRect()
    const clear = document.querySelector("#search [data-align=inline-end]")!.getBoundingClientRect()
    const input = search().getBoundingClientRect()
    expect(icon.right).toBeLessThanOrEqual(input.left + 0.5)
    expect(clear.left).toBeGreaterThanOrEqual(input.right - 0.5)
    expect(input.height).toBeGreaterThan(20)
    expect(group.height).toBeLessThan(40)

    const box = document.querySelector("#note")!.getBoundingClientRect()
    const counter = document.querySelector("#note [data-align=block-end]")!.getBoundingClientRect()
    expect(counter.top).toBeGreaterThanOrEqual(note().getBoundingClientRect().bottom - 0.5)
    expect(counter.bottom).toBeLessThanOrEqual(box.bottom)
  })

  it("focuses its input when an addon's icon or text is pressed", async () => {
    mounted = await mount(Example)
    await userEvent.click(document.querySelector("#search [data-align=inline-start] svg")!)
    expect(document.activeElement).toBe(search())

    await userEvent.click(document.querySelector("#note [data-slot=input-group-addon] span")!)
    expect(document.activeElement).toBe(note())
    await userEvent.keyboard("hello")
    await expect.poll(() => document.querySelector("#note [data-slot=input-group-addon] span")!.textContent).toBe(
      "5/280"
    )
  })

  it("leaves a press in an addon's popup alone", async () => {
    mounted = await mount(Example)
    await userEvent.click(document.querySelector("#about")!)
    expect(document.activeElement).not.toBe(document.querySelector("#url input"))
  })

  it("leaves a press on an addon's button to the button", async () => {
    mounted = await mount(Example)
    expect(search().value).toBe("Clear me")
    await userEvent.click(document.querySelector("[aria-label='Clear input']")!)
    await expect.poll(() => search().value).toBe("")
    expect(document.querySelector("output")!.textContent).toBe("1")
    expect(document.querySelector("[aria-label='Clear input']")).toBeNull()
  })
})
