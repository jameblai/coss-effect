import { XIcon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RemovedBadge: {},
  ToggledFilter: {}
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ removed: Schema.Boolean, filtered: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ removed: false, filtered: false }),
  update: {
    RemovedBadge: ($) => $.evolve({ removed: true }),
    ToggledFilter: ($) => $.evolve({ filtered: (filtered) => !filtered })
  },
  view: (h, model) =>
    h.div.class("flex gap-2 p-4").children(
      !model.removed &&
        Badge(h, { class: "gap-0" }).children(
          "Removable",
          h.button
            .attrs({ "aria-label": "Remove badge", type: "button" })
            .class(
              "-my-px -ms-px -me-1.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[inherit] p-0"
            )
            .on("click", Message.RemovedBadge())
            .children(XIcon(h))
        ),
      Badge(h, {
        element: h.button.attrs({ type: "button", "aria-pressed": model.filtered ? "true" : "false" }).on(
          "click",
          Message.ToggledFilter()
        ),
        variant: model.filtered ? "default" : "outline"
      }).children("Filter")
    )
})

describe("badge", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("removes itself from the button inside it", async () => {
    mounted = await mount(Example)
    const badges = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=badge]"))
    expect(badges().map((badge) => badge.textContent)).toEqual(["Removable", "Filter"])
    const box = badges()[0]!.getBoundingClientRect()
    expect(box.width).toBeGreaterThan(0)
    expect(box.height).toBeGreaterThan(0)

    await userEvent.click(document.querySelector("[aria-label='Remove badge']")!)
    await expect.poll(() => badges().map((badge) => badge.textContent)).toEqual(["Filter"])
  })

  it("drawn as a button, keeps the element's click and toggles its look", async () => {
    mounted = await mount(Example)
    const filter = () => document.querySelector<HTMLElement>("button[data-slot=badge]")!
    expect(filter().getAttribute("aria-pressed")).toBe("false")
    expect(filter().className).toContain("border-input")
    expect(getComputedStyle(filter()).cursor).toBe("pointer")

    await userEvent.click(filter())
    await expect.poll(() => filter().getAttribute("aria-pressed")).toBe("true")
    expect(filter().className).toContain("bg-primary")

    filter().focus()
    await userEvent.keyboard("{Enter}")
    await expect.poll(() => filter().getAttribute("aria-pressed")).toBe("false")
  })
})
