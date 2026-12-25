import { Switch } from "#ui/switch"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ToggledMarketing: { checked: Schema.Boolean }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ marketing: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ marketing: false }),
  update: {
    ToggledMarketing: ($, { checked }) => $.evolve({ marketing: checked })
  },
  view: (h, model) =>
    h.form.attr("id", "form").children(
      h.label.attr("id", "label").children(
        Switch(h, {
          props: { checked: model.marketing, name: "marketing" },
          onToggle: ({ checked }) => Message.ToggledMarketing({ checked })
        }),
        "Marketing emails"
      ),
      h.label.children(Switch(h, { props: { checked: true, disabled: true } }).attr("aria-label", "Locked"))
    )
})

describe("switch", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const marketing = () => document.querySelector<HTMLElement>("#label [data-slot=switch]")!
  const thumb = () => marketing().querySelector<HTMLElement>("[data-slot=switch-thumb]")!
  const submitted = () => new FormData(document.querySelector<HTMLFormElement>("#form")!).get("marketing")

  it("toggles from a click, the label and Space, and moves its thumb across", async () => {
    mounted = await mount(Example)
    expect(marketing().getAttribute("aria-checked")).toBe("false")
    expect(marketing().getBoundingClientRect().width).toBeGreaterThan(20)
    const offLeft = thumb().getBoundingClientRect().left
    expect(submitted()).toBeNull()

    await userEvent.click(marketing())
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("true")
    expect(marketing().hasAttribute("data-checked")).toBe(true)
    expect(submitted()).toBe("on")
    expect(thumb().getBoundingClientRect().left).toBeGreaterThan(offLeft + 5)

    await userEvent.click(document.querySelector("#label")!, { position: { x: 60, y: 5 } })
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("false")

    marketing().focus()
    await userEvent.keyboard(" ")
    await mounted.settle()
    expect(marketing().getAttribute("aria-checked")).toBe("true")
  })

  it("slides its thumb across, there and back", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const left = () => thumb().getBoundingClientRect().left
    /** Toggles from the keyboard, which leaves the thumb unpressed, and gives the slide, stopped as it starts. */
    const startSlide = async (): Promise<CSSTransition> => {
      const started = new Promise<CSSTransition>((resolve) => {
        const observer = new MutationObserver(() => {
          const slide = thumb().getAnimations().find((animation): animation is CSSTransition =>
            animation instanceof CSSTransition && animation.transitionProperty === "translate"
          )
          if (slide === undefined) return
          slide.pause()
          observer.disconnect()
          resolve(slide)
        })
        observer.observe(thumb(), { attributes: true })
      })
      await userEvent.keyboard(" ")
      return started
    }
    const off = left()
    marketing().focus()

    for (const [from, to] of [[off, off + 12], [off + 12, off]] as const) {
      const slide = await startSlide()
      expect(slide.effect!.getComputedTiming().duration).toBe(150)
      slide.currentTime = 0
      expect(left()).toBeCloseTo(from, 1)
      slide.currentTime = 50
      expect(left()).toBeGreaterThan(off + 1)
      expect(left()).toBeLessThan(off + 11)
      slide.play()
      await expect.poll(() => thumb().getAnimations()).toEqual([])
      expect(left()).toBeCloseTo(to, 1)
    }
  })

  it("a disabled switch ignores clicks", async () => {
    mounted = await mount(Example)
    const locked = document.querySelector<HTMLButtonElement>("[aria-label=Locked]")!
    expect(locked.disabled).toBe(true)
    await userEvent.click(locked, { force: true })
    await mounted.settle()
    expect(locked.getAttribute("aria-checked")).toBe("true")
  })
})
