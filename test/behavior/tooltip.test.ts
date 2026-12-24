import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip, TooltipProvider } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import { TooltipPopup, TooltipTrigger, tooltipDefaults } from "#ui/tooltip"
import { mount, type Mounted } from "../support/mount.ts"

const Tip = Schema.Literals(["bold", "italic"])

const Message = UiSchema.TaggedEnum({
  RequestedOpenTip: { tip: Tip },
  RequestedCloseTip: { tip: Tip }
})

const tips = [
  { tip: "bold", label: "Bold", hint: "Make text bold" },
  { tip: "italic", label: "Italic", hint: "Apply italic formatting to text" }
] as const

const Toolbar = Html.component({
  name: "Toolbar",
  props: Schema.Struct({ side: Schema.Literals(["top", "bottom", "left", "right"]) }),
  model: Schema.Struct({ open: Schema.NullOr(Tip) }),
  message: Message
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenTip: ($, { tip }) => $.evolve({ open: tip }),
    RequestedCloseTip: ($, { tip }) => ($.model.open === tip ? $.evolve({ open: null }) : $.model)
  },
  view: (h, model) =>
    h.div.class("flex h-96 items-center justify-center").children(
      TooltipProvider(h, {
        props: {},
        view: () =>
          h.div.class("flex gap-2").children(
            tips.map(({ hint, label, tip }) =>
              Tooltip(h, {
                key: tip,
                props: { open: model.open === tip, side: h.props.side, ...tooltipDefaults, delay: 100 },
                onEmit: {
                  RequestedOpen: () => Message.RequestedOpenTip({ tip }),
                  RequestedClose: () => Message.RequestedCloseTip({ tip })
                },
                view: (tooltip) =>
                  h.div.class("contents").children(
                    Button(h, { element: TooltipTrigger(h, tooltip, { element: h.button.id(tip) }), variant: "outline" })
                      .children(label),
                    TooltipPopup(h, tooltip).children(hint)
                  )
              })
            )
          )
      })
    )
})

const Shared = Html.component({
  name: "Shared",
  model: Schema.Struct({ open: Schema.Boolean, tip: Schema.NullOr(Schema.String) }),
  message: UiSchema.TaggedEnum({ RequestedOpen: { tip: Schema.NullOr(Schema.String) }, RequestedClose: {} })
}).make({
  init: () => ({ open: false, tip: null }),
  update: {
    RequestedOpen: ($, { tip }) => $.evolve({ open: true, tip }),
    RequestedClose: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open, triggerId: model.tip, delay: 0, closeDelay: 50, ...tooltipDefaults },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ({ _tag: "RequestedOpen" as const, tip: triggerId }),
        RequestedClose: () => ({ _tag: "RequestedClose" as const })
      },
      view: (tooltip) =>
        h.div.class("flex h-96 items-center justify-center gap-2").children(
          tips.map(({ label, tip }) =>
            Button(h, { element: TooltipTrigger(h, tooltip, { element: h.button.id(tip) }), variant: "outline" })
              .children(label)
          ),
          TooltipPopup(h, tooltip).children(tips.find(({ tip }) => tip === tooltip.triggerId)?.hint ?? "")
        )
    })
})

/** What an element looks like as it enters the document, the transitions it runs, and whether it was seen closing. */
const watchMotion = (slot: string) => {
  const seen = {
    first: undefined as { readonly starting: boolean; readonly opacity: string; readonly scale: string } | undefined,
    ending: false,
    ran: new Set<string>()
  }
  const observer = new MutationObserver(() => {
    const element = document.querySelector(`[data-slot=${slot}]`)
    if (element === null) return
    if (seen.first === undefined) {
      const { opacity, scale } = getComputedStyle(element)
      seen.first = { starting: element.hasAttribute("data-starting-style"), opacity, scale }
    }
    if (element.hasAttribute("data-ending-style")) seen.ending = true
  })
  observer.observe(document.body, { attributes: true, childList: true, subtree: true })
  const onRun = (event: TransitionEvent) => {
    if ((event.target as Element).getAttribute("data-slot") === slot) seen.ran.add(event.propertyName)
  }
  document.addEventListener("transitionrun", onRun)
  return {
    seen,
    stop: () => {
      observer.disconnect()
      document.removeEventListener("transitionrun", onRun)
    }
  }
}

describe("tooltip", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=tooltip-${name}]`)
  const popup = () => slot("popup")
  const trigger = (id: string) => document.getElementById(id)!
  const boxOf = (element: Element | null) => element!.getBoundingClientRect()
  const leave = async (id: string) => {
    await userEvent.unhover(trigger(id))
    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
  }

  it("opens on hover after its delay, above the trigger with a 4px gap, and closes when the pointer leaves", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    expect(popup()).toBeNull()

    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => {
      expect(popup()!.textContent).toBe("Make text bold")
      expect(trigger("bold").hasAttribute("data-popup-open")).toBe(true)
      const box = boxOf(popup())
      const anchor = boxOf(trigger("bold"))
      expect(box.width).toBeGreaterThan(50)
      expect(box.bottom).toBeCloseTo(anchor.top - 4, 0)
      // Centred on the trigger, give or take the whole pixel the kit snaps to.
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })
    // The browser's popover background and scrolling are undone: nothing shows in the gap.
    expect(getComputedStyle(slot("positioner")!).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    expect(getComputedStyle(slot("positioner")!).overflow).toBe("visible")

    await leave("bold")
    await vi.waitFor(() => expect(popup()).toBeNull())
  })

  it("moves to the next trigger at once inside a provider", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => expect(popup()?.textContent).toBe("Make text bold"))
    await userEvent.hover(trigger("italic"))
    await vi.waitFor(() => {
      expect(document.querySelectorAll("[data-slot=tooltip-popup]")).toHaveLength(1)
      expect(popup()!.textContent).toBe("Apply italic formatting to text")
    })
  })

  it("opens on keyboard focus with no transition, and closes on Escape", async () => {
    mounted = await mount(Toolbar, { side: "bottom" })
    await userEvent.keyboard("{Tab}")
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(trigger("bold"))
      expect(boxOf(popup()).top).toBeCloseTo(boxOf(trigger("bold")).bottom + 4, 0)
      expect(popup()!.getAttribute("data-side")).toBe("bottom")
    })
    for (const name of ["positioner", "popup", "viewport"]) {
      expect(slot(name)!.getAttribute("data-instant")).toBe("focus")
    }
    expect(getComputedStyle(slot("positioner")!).transitionProperty).toBe("none")
    expect(getComputedStyle(slot("viewport")!).transitionProperty).toBe("none")

    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(popup()).toBeNull())
  })

  it("closes when its trigger is pressed", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await userEvent.click(trigger("bold"))
    await vi.waitFor(() => expect(popup()).toBeNull())
  })

  it("shows on the left and right with the same gap", async () => {
    mounted = await mount(Toolbar, { side: "left" })
    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => expect(boxOf(popup()).right).toBeCloseTo(boxOf(trigger("bold")).left - 4, 0))
    await mounted.unmount()

    mounted = await mount(Toolbar, { side: "right" })
    await userEvent.hover(trigger("italic"))
    await vi.waitFor(() => expect(boxOf(popup()).left).toBeCloseTo(boxOf(trigger("italic")).right + 4, 0))
  })

  it("fades and scales in, and out before it is removed", async () => {
    mounted = await mount(Toolbar, { side: "top" }, { motion: true })
    const motion = watchMotion("tooltip-popup")
    try {
      await userEvent.hover(trigger("bold"))
      await vi.waitFor(() => expect(popup()).not.toBeNull())
      expect(motion.seen.first).toEqual({ starting: true, opacity: "0", scale: "0.98" })
      await vi.waitFor(() => {
        expect(popup()!.hasAttribute("data-starting-style")).toBe(false)
        expect(getComputedStyle(popup()!).opacity).toBe("1")
        expect(getComputedStyle(popup()!).scale).toBe("none")
      })
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])

      motion.seen.ran.clear()
      let endingAt = 0
      let place: DOMRect | undefined
      const anchor = boxOf(trigger("bold"))
      popup()!.addEventListener("transitionrun", () => {
        endingAt ||= performance.now()
        place ??= boxOf(popup())
      })
      await leave("bold")
      await vi.waitFor(() => expect(popup()).toBeNull())
      expect(motion.seen.ending).toBe(true)
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])
      // It stayed where it was, shown, for the 150ms of the transition.
      expect(performance.now() - endingAt).toBeGreaterThan(100)
      expect(place!.width).toBeGreaterThan(50)
      expect(place!.bottom).toBeLessThanOrEqual(anchor.top - 3)
      expect(place!.bottom).toBeGreaterThan(anchor.top - 6)
    } finally {
      motion.stop()
    }
  })

  it("comes back when it is opened again on its way out", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
    const element = popup()!
    const back = new Promise<void>((resolve) => {
      const observer = new MutationObserver(() => {
        if (!element.hasAttribute("data-ending-style")) return
        observer.disconnect()
        trigger("bold").focus({ focusVisible: true } as FocusOptions)
        resolve()
      })
      observer.observe(element, { attributes: true })
    })
    await leave("bold")
    await back
    await vi.waitFor(() => {
      expect(element.hasAttribute("data-open")).toBe(true)
      expect(getComputedStyle(element).opacity).toBe("1")
    })
    expect(popup()).toBe(element)
    expect(element.hasAttribute("data-ending-style")).toBe(false)
  })

  it("shared by several triggers: resizes and cross-fades as it moves between them", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    await userEvent.hover(trigger("bold"))
    await vi.waitFor(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
    const element = popup()!
    const before = boxOf(element).width

    const ran = new Set<string>()
    const onRun = (event: TransitionEvent) => {
      const target = event.target as Element
      const name = target.getAttribute("data-slot") ??
        (target.hasAttribute("data-previous") ? "previous" : target.hasAttribute("data-current") ? "current" : "other")
      ran.add(`${name} ${event.propertyName}`)
    }
    const widths = new Set<number>()
    let previous: string | null = null
    let direction: string | null = null
    const observer = new MutationObserver(() => {
      previous ??= document.querySelector("[data-previous]")?.textContent ?? null
      direction ??= slot("viewport")?.getAttribute("data-activation-direction") ?? null
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    document.addEventListener("transitionrun", onRun)
    let sampling = true
    const sample = () => {
      widths.add(boxOf(element).width)
      if (sampling) requestAnimationFrame(sample)
    }
    sample()
    try {
      await userEvent.hover(trigger("italic"))
      await vi.waitFor(() => {
        expect(popup()!.querySelector("[data-current]")!.textContent).toBe("Apply italic formatting to text")
        expect(ran).toContain("tooltip-popup width")
        expect(document.querySelector("[data-previous]")).toBeNull()
        expect(slot("viewport")!.hasAttribute("data-transitioning")).toBe(false)
        const anchor = boxOf(trigger("italic"))
        const box = boxOf(popup())
        expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
        expect(box.bottom).toBeCloseTo(anchor.top - 4, 0)
      })
    } finally {
      sampling = false
      observer.disconnect()
      document.removeEventListener("transitionrun", onRun)
    }
    expect(popup()).toBe(element)
    expect(previous).toBe("Make text bold")
    expect(direction).toBe("right ")
    expect([...ran]).toEqual(expect.arrayContaining(["current opacity", "previous opacity", "tooltip-positioner left"]))
    // The width went through sizes between the two contents' own.
    const after = boxOf(element).width
    expect(after).toBeGreaterThan(before + 20)
    expect([...widths].some((width) => width > before + 1 && width < after - 1)).toBe(true)

    await leave("italic")
    await vi.waitFor(() => expect(popup()).toBeNull())
  })
})
