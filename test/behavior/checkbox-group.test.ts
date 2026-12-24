import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { mount, type Mounted } from "../support/mount.ts"

const frameworks = [
  { id: "next", name: "Next.js" },
  { id: "vite", name: "Vite" },
  { id: "astro", name: "Astro" }
]

const Message = UiSchema.TaggedEnum({
  UpdatedFrameworks: { value: Schema.Array(Schema.String) }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ frameworks: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ frameworks: ["next"] }),
  update: {
    UpdatedFrameworks: ($, { value }) => $.evolve({ frameworks: value })
  },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      CheckboxGroup(h, {
        props: { value: model.frameworks, allValues: frameworks.map((framework) => framework.id), name: "frameworks" },
        onEmit: { Updated: ({ value }) => Message.UpdatedFrameworks({ value }) },
        view: (checkboxGroup) =>
          CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "caption").children(
            h.label.attr("id", "caption").children(
              Checkbox(h, { key: "parent", props: { parent: true } }),
              "Frameworks"
            ),
            frameworks.map((framework) =>
              h.label.class("ms-4").attr("id", framework.id).children(
                Checkbox(h, { key: framework.id, props: { value: framework.id } }),
                framework.name
              )
            )
          )
      })
    )
})

describe("checkbox-group", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const box = (id: string) => document.querySelector<HTMLElement>(`#${id} [data-slot=checkbox]`)!
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).getAll("frameworks")

  it("ticks members, and the parent follows and ticks them all", async () => {
    mounted = await mount(Example)
    const group = document.querySelector<HTMLElement>("[role=group]")!
    expect(group.className).toBe("flex flex-col items-start gap-3")
    expect(box("caption").getAttribute("aria-checked")).toBe("mixed")
    expect(submitted()).toEqual(["next"])

    await userEvent.click(box("vite"))
    await mounted.settle()
    expect(box("vite").getAttribute("aria-checked")).toBe("true")
    expect(submitted()).toEqual(["next", "vite"])

    await userEvent.click(box("astro"))
    await mounted.settle()
    expect(box("caption").getAttribute("aria-checked")).toBe("true")

    await userEvent.click(box("caption"))
    await mounted.settle()
    expect(box("caption").getAttribute("aria-checked")).toBe("false")
    expect(frameworks.map((framework) => box(framework.id).getAttribute("aria-checked"))).toEqual([
      "false",
      "false",
      "false"
    ])
    expect(submitted()).toEqual([])

    // The members are stacked, one under the other, and indented.
    const next = box("next").getBoundingClientRect()
    const vite = box("vite").getBoundingClientRect()
    expect(vite.top).toBeGreaterThan(next.bottom)
    expect(next.left).toBeGreaterThan(box("caption").getBoundingClientRect().left)
  })
})
