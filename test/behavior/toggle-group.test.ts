import { ToggleGroupItem, ToggleGroupRoot, ToggleGroupSeparator } from "#ui/toggle-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledAlign: { value: Schema.Array(Schema.String) },
  ToggledMarks: { value: Schema.Array(Schema.String) }
})

const alignments = ["left", "center", "right"]
const marks = ["bold", "italic", "underline"]

const Editor = Html.component({
  name: "Editor",
  model: Schema.Struct({ align: Schema.Array(Schema.String), marks: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ align: ["left"], marks: ["bold"] }),
  update: {
    ToggledAlign: ($, { value }) => $.evolve({ align: value }),
    ToggledMarks: ($, { value }) => $.evolve({ marks: value })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-start gap-4").children(
      ToggleGroup(h, {
        key: "align",
        props: {
          value: model.align,
          items: alignments.map((value) => value === "right" ? { value, disabled: true } : { value })
        },
        onEmit: ({ value }) => Message.ToggledAlign({ value }),
        view: (toggleGroup) =>
          ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).attr("id", "align").children(
            alignments.flatMap((value, index) => [
              index > 0 && ToggleGroupSeparator(h),
              ToggleGroupItem(h, toggleGroup, { value, variant: "outline" }).attr("aria-label", value).children(value)
            ])
          )
      }),
      ToggleGroup(h, {
        key: "marks",
        props: {
          value: model.marks,
          items: marks.map((value) => ({ value })),
          multiple: true,
          orientation: "vertical"
        },
        onEmit: ({ value }) => Message.ToggledMarks({ value }),
        view: (toggleGroup) =>
          ToggleGroupRoot(h, toggleGroup, { size: "sm", variant: "outline" }).attr("id", "marks").children(
            marks.map((value) =>
              ToggleGroupItem(h, toggleGroup, { value, size: "sm", variant: "outline" }).attr("aria-label", value)
                .children(value)
            )
          )
      }),
      h.p.attr("id", "state").children(`align=${model.align.join(",")} marks=${model.marks.join(",")}`)
    )
})

describe("toggle-group", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const item = (group: string, label: string) =>
    document.querySelector<HTMLButtonElement>(`#${group} [aria-label=${label}]`)!
  const pressed = (group: string) =>
    Array.from(document.querySelectorAll(`#${group} [data-pressed]`), (node) => node.getAttribute("aria-label"))
  const state = () => document.querySelector("#state")!.textContent

  it("presses one item at a time, and releases the pressed one", async () => {
    mounted = await mount(Editor)
    expect(pressed("align")).toEqual(["left"])

    await userEvent.click(item("align", "center"))
    await mounted.settle()
    expect(pressed("align")).toEqual(["center"])
    expect(item("align", "left").getAttribute("aria-pressed")).toBe("false")

    await userEvent.click(item("align", "center"))
    await mounted.settle()
    expect(pressed("align")).toEqual([])
    expect(state()).toBe("align= marks=bold")

    await userEvent.click(item("align", "right"), { force: true })
    await mounted.settle()
    expect(pressed("align")).toEqual([])
  })

  it("joins the outline items into one control, divided by separators", async () => {
    mounted = await mount(Editor)
    const left = item("align", "left").getBoundingClientRect()
    const center = item("align", "center").getBoundingClientRect()
    const separator = document.querySelector("#align [data-slot=separator]")!.getBoundingClientRect()
    expect(left.width).toBeGreaterThan(20)
    expect(separator.width).toBe(1)
    expect(separator.left).toBeCloseTo(left.right, 0)
    expect(center.left).toBeCloseTo(separator.right, 0)
    expect(getComputedStyle(item("align", "center")).borderTopLeftRadius).toBe("0px")
  })

  it("moves focus with the arrow keys, skipping the disabled item, and presses with Space", async () => {
    mounted = await mount(Editor)
    await userEvent.tab()
    expect(document.activeElement).toBe(item("align", "left"))
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(item("align", "center"))
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    expect(document.activeElement).toBe(item("align", "left"))
    await userEvent.keyboard("{End}")
    await mounted.settle()
    expect(document.activeElement).toBe(item("align", "center"))
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(pressed("align")).toEqual(["center"])
  })

  it("a vertical outline group of several stacks, moves with Down and Up and keeps every pressed item", async () => {
    mounted = await mount(Editor)
    const bold = item("marks", "bold").getBoundingClientRect()
    const italic = item("marks", "italic").getBoundingClientRect()
    expect(italic.top).toBeGreaterThan(bold.bottom - 1)
    expect(italic.left).toBeCloseTo(bold.left, 0)

    await userEvent.click(item("marks", "underline"))
    await mounted.settle()
    expect(pressed("marks")).toEqual(["bold", "underline"])

    await userEvent.keyboard("{ArrowUp}")
    await mounted.settle()
    expect(document.activeElement).toBe(item("marks", "italic"))
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    expect(pressed("marks")).toEqual(["bold", "italic", "underline"])
    expect(state()).toBe("align=left marks=bold,underline,italic")
  })
})
