import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, Popover, Tooltip, TooltipProvider } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import { DialogPopup } from "#ui/dialog"
import { PopoverPopup, popoverDefaults, PopoverTrigger } from "#ui/popover"
import { type TooltipParts, TooltipPopup, TooltipTrigger, tooltipDefaults } from "#ui/tooltip"
import { mount, type Mounted } from "../support/mount.ts"

// Long enough for a machine that is busy with other tests.
const until = <A>(check: () => A): Promise<A> => vi.waitFor(check, { timeout: 8000 })

const Tip = Schema.Literals(["bold", "italic"])

const Side = Schema.Literals(["top", "bottom", "left", "right"])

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
  props: Schema.Struct({ side: Side }),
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
  props: Schema.Struct({ side: Schema.optional(Side), class: Schema.optional(Schema.String) }),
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
      props: { open: model.open, triggerId: model.tip, delay: 0, closeDelay: 50, side: h.props.side, ...tooltipDefaults },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ({ _tag: "RequestedOpen" as const, tip: triggerId }),
        RequestedClose: () => ({ _tag: "RequestedClose" as const })
      },
      view: (tooltip) =>
        h.div.class("flex h-96 items-center justify-center gap-2").class(
          // The popup beside one button would cover the next.
          h.props.side === "left" || h.props.side === "right" ? "flex-col" : ""
        ).children(
          tips.map(({ label, tip }) =>
            Button(h, { element: TooltipTrigger(h, tooltip, { element: h.button.id(tip) }), variant: "outline" })
              .children(label)
          ),
          TooltipPopup(h, tooltip, { class: h.props.class }).children(tips.find(({ tip }) => tip === tooltip.triggerId)?.hint ?? "")
        )
    })
})

const InFormMessage = UiSchema.TaggedEnum({ IgnoredTooltip: {} })

// Triggers in a form: two with no type of their own, and two whose type is the caller's.
const InForm = Html.component({
  name: "InForm",
  model: Schema.Struct({}),
  message: InFormMessage
}).make({
  init: () => ({}),
  update: { IgnoredTooltip: ($) => $.model },
  view: (h) => {
    const tip = (key: string, draw: (tooltip: TooltipParts) => ReturnType<typeof h.button.attr>) =>
      Tooltip(h, {
        key,
        props: { open: false, ...tooltipDefaults },
        onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
        view: draw
      })
    return h.form.children(
      tip("bare", (tooltip) => TooltipTrigger(h, tooltip).id("bare").children("Bare")),
      tip("element", (tooltip) => TooltipTrigger(h, tooltip, { element: h.button.id("element") }).children("Element")),
      tip("submit", (tooltip) =>
        TooltipTrigger(h, tooltip, { element: h.button.id("submit").attr("type", "submit") }).children("Submit")),
      tip("chained", (tooltip) => TooltipTrigger(h, tooltip).id("chained").attr("type", "submit").children("Chained"))
    )
  }
})

const NestedMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  RequestedOpenTip: {},
  RequestedCloseTip: {}
})

// A tooltip on a button inside a popover or a dialog.
const Nested = Html.component({
  name: "Nested",
  props: Schema.Struct({ inside: Schema.Literals(["popover", "dialog"]) }),
  model: Schema.Struct({ open: Schema.Boolean, tip: Schema.Boolean }),
  message: NestedMessage
}).make({
  init: () => ({ open: false, tip: false }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false }),
    RequestedOpenTip: ($) => $.evolve({ tip: true }),
    RequestedCloseTip: ($) => $.evolve({ tip: false })
  },
  view: (h, model) => {
    const onEmit = {
      RequestedOpen: () => NestedMessage.RequestedOpen(),
      RequestedClose: () => NestedMessage.RequestedClose(),
      Settled: () => undefined
    }
    const tip = Tooltip(h, {
      props: { open: model.tip, delay: 0, ...tooltipDefaults },
      onEmit: {
        RequestedOpen: () => NestedMessage.RequestedOpenTip(),
        RequestedClose: () => NestedMessage.RequestedCloseTip()
      },
      view: (tooltip) =>
        h.div.children(
          h.button.id("first").children("First"),
          TooltipTrigger(h, tooltip, { element: h.button.id("help") }).children("Help"),
          TooltipPopup(h, tooltip).children("Read more")
        )
    })
    return h.props.inside === "popover"
      ? Popover(h, {
        props: { open: model.open, ...popoverDefaults },
        onEmit,
        view: (popover) =>
          h.div.class("flex h-96 items-center justify-center").children(
            PopoverTrigger(h, popover, { element: h.button.id("open") }).children("Open"),
            PopoverPopup(h, popover)?.children(tip)
          )
      })
      : Dialog(h, {
        props: { open: model.open },
        onEmit,
        view: (dialog) =>
          h.div.class("flex h-96 items-center justify-center").children(
            dialog.trigger(h.button.id("open")).children("Open"),
            DialogPopup(h, dialog)?.children(tip)
          )
      })
  }
})

/** Reads the page after each frame is painted, until `stop`. */
const watchFrames = <A>(read: () => A) => {
  const frames: Array<A> = []
  const channel = new MessageChannel()
  channel.port1.onmessage = () => frames.push(read())
  let running = true
  const next = () => {
    if (!running) return
    channel.port2.postMessage(null)
    requestAnimationFrame(next)
  }
  requestAnimationFrame(next)
  return {
    frames,
    stop: () => {
      running = false
      channel.port1.close()
    }
  }
}

/** Reads the page once, with the popup halfway to its new size and everything else that moves halfway too. */
const halfway = <A>(read: () => A) => {
  const seen = {
    read: undefined as A | undefined,
    stop: () => document.removeEventListener("transitionrun", onRun)
  }
  const onRun = (event: TransitionEvent) => {
    const slot = (event.target as Element).getAttribute("data-slot")
    if (slot !== "tooltip-popup" || !/^(width|height)$/.test(event.propertyName) || seen.read !== undefined) return
    const animations = document.getAnimations()
    for (const animation of animations) {
      animation.pause()
      animation.currentTime = Number(animation.effect!.getComputedTiming().duration) / 2
    }
    seen.read = read()
    for (const animation of animations) animation.play()
  }
  document.addEventListener("transitionrun", onRun)
  return seen
}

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

describe("tooltip", { timeout: 60_000 }, () => {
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
    await until(() => {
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
    await until(() => expect(popup()).toBeNull())
  })

  it("moves to the next trigger at once inside a provider", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    await userEvent.hover(trigger("bold"))
    await until(() => expect(popup()?.textContent).toBe("Make text bold"))
    await userEvent.hover(trigger("italic"))
    await until(() => {
      expect(document.querySelectorAll("[data-slot=tooltip-popup]")).toHaveLength(1)
      expect(popup()!.textContent).toBe("Apply italic formatting to text")
    })
  })

  it("opens on keyboard focus with no transition, and closes on Escape", async () => {
    mounted = await mount(Toolbar, { side: "bottom" })
    await userEvent.keyboard("{Tab}")
    await until(() => {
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
    await until(() => expect(popup()).toBeNull())
  })

  it("closes when its trigger is pressed", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    await userEvent.hover(trigger("bold"))
    await until(() => expect(popup()).not.toBeNull())
    await userEvent.click(trigger("bold"))
    await until(() => expect(popup()).toBeNull())
  })

  it("does not submit the form around it, unless the caller made it a submit button", async () => {
    mounted = await mount(InForm)
    const submitters: Array<string | undefined> = []
    document.querySelector("form")!.addEventListener("submit", (event) => {
      event.preventDefault()
      submitters.push(event.submitter?.id)
    })
    for (const id of ["bare", "element", "submit", "chained"]) await userEvent.click(trigger(id))
    expect(submitters).toEqual(["submit", "chained"])
  })

  it("shows on the left and right with the same gap", async () => {
    mounted = await mount(Toolbar, { side: "left" })
    await userEvent.hover(trigger("bold"))
    await until(() => expect(boxOf(popup()).right).toBeCloseTo(boxOf(trigger("bold")).left - 4, 0))
    await mounted.unmount()

    mounted = await mount(Toolbar, { side: "right" })
    await userEvent.hover(trigger("italic"))
    await until(() => expect(boxOf(popup()).left).toBeCloseTo(boxOf(trigger("italic")).right + 4, 0))
  })

  it("fades and scales in, and out before it is removed", async () => {
    mounted = await mount(Toolbar, { side: "top" }, { motion: true })
    const motion = watchMotion("tooltip-popup")
    try {
      await userEvent.hover(trigger("bold"))
      await until(() => expect(popup()).not.toBeNull())
      expect(motion.seen.first).toEqual({ starting: true, opacity: "0", scale: "0.98" })
      await until(() => {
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
      await until(() => expect(popup()).toBeNull())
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
    await until(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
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
    await until(() => {
      expect(element.hasAttribute("data-open")).toBe(true)
      expect(getComputedStyle(element).opacity).toBe("1")
    })
    expect(popup()).toBe(element)
    expect(element.hasAttribute("data-ending-style")).toBe(false)
  })

  it("shared by several triggers: resizes and cross-fades as it moves between them", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    await userEvent.hover(trigger("bold"))
    await until(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
    const element = popup()!
    const before = boxOf(element).width
    const half = halfway(() => boxOf(element).width)

    const ran = new Set<string>()
    const onRun = (event: TransitionEvent) => {
      const target = event.target as Element
      const name = target.getAttribute("data-slot") ??
        (target.hasAttribute("data-previous") ? "previous" : target.hasAttribute("data-current") ? "current" : "other")
      ran.add(`${name} ${event.propertyName}`)
    }
    let previous: string | null = null
    let direction: string | null = null
    const observer = new MutationObserver(() => {
      previous ??= document.querySelector("[data-previous]")?.textContent ?? null
      direction ??= slot("viewport")?.getAttribute("data-activation-direction") ?? null
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    document.addEventListener("transitionrun", onRun)
    try {
      await userEvent.hover(trigger("italic"))
      await until(() => {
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
      half.stop()
      observer.disconnect()
      document.removeEventListener("transitionrun", onRun)
    }
    expect(popup()).toBe(element)
    expect(previous).toBe("Make text bold")
    expect(direction).toBe("right ")
    expect([...ran]).toEqual(expect.arrayContaining(["current opacity", "previous opacity", "tooltip-positioner left"]))
    // The width goes through sizes between the two contents' own.
    const after = boxOf(element).width
    expect(after).toBeGreaterThan(before + 20)
    expect(half.read).toBeGreaterThan(before + 1)
    expect(half.read).toBeLessThan(after - 1)

    await leave("italic")
    await until(() => expect(popup()).toBeNull())
  })

  // Above, the texts wrap to different heights. On the left, they have different widths.
  for (const side of ["top", "left", "bottom", "right"] as const) {
    it(`keeps its edge at the trigger while it resizes between triggers, ${side}`, async () => {
      mounted = await mount(Shared, side === "top" || side === "bottom" ? { side, class: "max-w-32" } : { side }, {
        motion: true
      })
      await userEvent.hover(trigger("bold"))
      await until(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
      const facing = { top: "bottom", left: "right", bottom: "top", right: "left" } as const
      const edgeOf = (id: string) => boxOf(trigger(id))[side]
      const size = () => side === "top" || side === "bottom" ? boxOf(popup()).height : boxOf(popup()).width
      const before = size()
      const read = () => ({ edge: boxOf(popup())[facing[side]], size: size() })
      const watch = watchFrames(read)
      const half = halfway(read)
      try {
        await userEvent.hover(trigger("italic"))
        await until(() => {
          expect(slot("viewport")!.hasAttribute("data-transitioning")).toBe(false)
          expect(popup()!.textContent).toBe("Apply italic formatting to text")
          expect(Math.abs(boxOf(popup())[facing[side]] - edgeOf("italic"))).toBeLessThan(5)
          expect(size()).toBeGreaterThan(before + 10)
        })
      } finally {
        watch.stop()
        half.stop()
      }
      // Halfway and in every painted frame, it is never nearer or further than where it was and where it goes.
      expect(half.read!.size).toBeGreaterThan(before + 1)
      expect(half.read!.size).toBeLessThan(size() - 1)
      const gap = side === "top" || side === "left" ? -4 : 4
      const ends = [edgeOf("bold") + gap, edgeOf("italic") + gap]
      for (const { edge } of [half.read!, ...watch.frames]) {
        expect(edge).toBeGreaterThan(Math.min(...ends) - 1.5)
        expect(edge).toBeLessThan(Math.max(...ends) + 1.5)
      }
    })
  }

  it("is never painted transparent when it opens with no transition", async () => {
    mounted = await mount(Toolbar, { side: "top" }, { motion: true })
    const read = () => {
      const element = popup()
      return element === null
        ? undefined
        : { text: element.textContent, opacity: getComputedStyle(element).opacity, shown: boxOf(element).width > 0 }
    }
    const watch = watchFrames(read)
    const motion = watchMotion("tooltip-popup")
    try {
      await userEvent.keyboard("{Tab}")
      await until(() => expect(read()?.text).toBe("Make text bold"))
      await mounted.settle()
      const focused = await until(() => {
        const drawn = watch.frames.filter((frame) => frame !== undefined)
        expect(drawn.length).toBeGreaterThan(0)
        return drawn
      })
      expect(new Set(focused.map(({ opacity }) => opacity))).toEqual(new Set(["1"]))

      expect(motion.seen.first).toEqual({ starting: false, opacity: "1", scale: "none" })

      // From one tooltip of the provider to the next, one of them is always there.
      watch.frames.length = 0
      await userEvent.hover(trigger("italic"))
      await until(() => expect(read()?.text).toBe("Apply italic formatting to text"))
      await mounted.settle()
      await until(() => expect(watch.frames.at(-1)?.text).toBe("Apply italic formatting to text"))
      expect(watch.frames.filter((frame) => frame?.opacity !== "1" || !frame.shown)).toEqual([])
    } finally {
      motion.stop()
      watch.stop()
    }
  })

  for (const inside of ["popover", "dialog"] as const) {
    it(`closes with the ${inside} around it on one Escape, and alone when its trigger has the focus`, async () => {
      mounted = await mount(Nested, { inside })
      const outer = () => document.querySelector(`[data-slot=${inside}-popup]`)
      await userEvent.click(trigger("open"))
      await until(() => expect(document.activeElement).toBe(trigger("first")))
      await mounted.settle()
      const showTip = async () => {
        await userEvent.hover(trigger("help"))
        await until(() => expect(popup()?.textContent).toBe("Read more"))
      }
      await showTip()
      trigger("help").focus()
      await userEvent.keyboard("{Escape}")
      await until(() => expect(popup()).toBeNull())
      await mounted.settle()
      expect(outer()).not.toBeNull()

      trigger("first").focus()
      await userEvent.hover(trigger("first"))
      await showTip()
      await userEvent.keyboard("{Escape}")
      await until(() => {
        expect(popup()).toBeNull()
        expect(outer()).toBeNull()
        expect(document.activeElement).toBe(trigger("open"))
      })
    })
  }
})
