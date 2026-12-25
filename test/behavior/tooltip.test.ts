import { Button } from "#ui/button"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip, TooltipProvider } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

// Long enough for a machine that is busy with other tests.
const until = <A>(check: () => A): Promise<A> => vi.waitFor(check, { timeout: 8000 })

const Tip = Schema.Literals(["bold", "italic"])

const Side = Schema.Literals(["top", "bottom", "left", "right"])

const tips = [
  { tip: "bold", label: "Bold", hint: "Make text bold" },
  { tip: "italic", label: "Italic", hint: "Apply italic formatting to text" }
] as const

const ToolbarMessage = UiSchema.TaggedEnum({
  RequestedOpenTip: { tip: Tip },
  RequestedCloseTip: { tip: Tip }
})

// A tooltip for each button.
const Toolbar = Html.component({
  name: "Toolbar",
  props: Schema.Struct({ side: Side }),
  model: Schema.Struct({ open: Schema.NullOr(Tip) }),
  message: ToolbarMessage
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
                  RequestedOpen: () => ToolbarMessage.RequestedOpenTip({ tip }),
                  RequestedClose: () => ToolbarMessage.RequestedCloseTip({ tip })
                },
                view: (tooltip) =>
                  h.div.children(
                    Button(h, {
                      element: TooltipTrigger(h, tooltip, { element: h.button.id(tip) }),
                      variant: "outline"
                    })
                      .children(label),
                    TooltipPopup(h, tooltip, { element: h.div.id(`${tip}-popup`) }).children(hint)
                  )
              })
            )
          )
      })
    )
})

const FormMessage = UiSchema.TaggedEnum({ SubmittedForm: {} })

// A trigger with no element of its own beside one the caller made a submit button.
const HintForm = Html.component({
  name: "HintForm",
  model: Schema.Struct({ submits: Schema.Number }),
  message: FormMessage
}).make({
  init: () => ({ submits: 0 }),
  update: { SubmittedForm: ($) => $.evolve({ submits: $.model.submits + 1 }) },
  view: (h, model) => {
    const requested = { RequestedOpen: () => undefined, RequestedClose: () => undefined }
    return h.form.on("submit", FormMessage.SubmittedForm()).children(
      Tooltip(h, {
        key: "help",
        props: { open: false, ...tooltipDefaults },
        onEmit: requested,
        view: (tooltip) => TooltipTrigger(h, tooltip).id("help").children("?")
      }),
      Tooltip(h, {
        key: "save",
        props: { open: false, ...tooltipDefaults },
        onEmit: requested,
        view: (tooltip) =>
          Button(h, { element: TooltipTrigger(h, tooltip), props: { type: "submit" } }).id("save").children("Save")
      }),
      h.output.id("submits").children(String(model.submits))
    )
  }
})

const SharedMessage = UiSchema.TaggedEnum({
  RequestedOpenHint: { tip: Schema.NullOr(Schema.String) },
  RequestedCloseHint: {}
})

// One tooltip for both buttons, which moves from the one to the other.
const Shared = Html.component({
  name: "Shared",
  props: Schema.Struct({
    side: Schema.optional(Schema.Literals(["top", "bottom", "left", "right", "inline-start", "inline-end"]))
  }),
  model: Schema.Struct({ open: Schema.Boolean, tip: Schema.NullOr(Schema.String) }),
  message: SharedMessage
}).make({
  init: () => ({ open: false, tip: null }),
  update: {
    RequestedOpenHint: ($, { tip }) => $.evolve({ open: true, tip }),
    RequestedCloseHint: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: {
        open: model.open,
        triggerId: model.tip,
        delay: 0,
        closeDelay: 50,
        side: h.props.side,
        ...tooltipDefaults
      },
      onEmit: {
        RequestedOpen: ({ triggerId }) => SharedMessage.RequestedOpenHint({ tip: triggerId }),
        RequestedClose: () => SharedMessage.RequestedCloseHint()
      },
      view: (tooltip) =>
        h.div.class("flex h-96 items-center justify-center gap-2").class(
          // The popup beside one button would cover the next.
          h.props.side === undefined || h.props.side === "top" || h.props.side === "bottom" ? "flex-row" : "flex-col"
        ).children(
          tips.map(({ label, tip }) =>
            Button(h, {
              class: "w-20",
              element: TooltipTrigger(h, tooltip, { element: h.button.id(tip) }),
              variant: "outline"
            })
              .children(label)
          ),
          // One text takes a line and the other two.
          TooltipPopup(h, tooltip, { class: "max-w-32", element: h.div.id("shared-popup") }).children(
            tips.find(({ tip }) => tip === tooltip.triggerId)?.hint ?? ""
          )
        )
    })
})

/** The transitions that run in the tooltip's own elements, as `part property from`. */
const watchTransitions = () => {
  const ran: Array<string> = []
  const onRun = (event: TransitionEvent) => {
    const element = event.target as Element
    const part = element.matches("[data-slot=tooltip-popup]")
      ? "popup"
      : element.matches(":has(> [data-slot=tooltip-popup])")
      ? "positioner"
      : undefined
    if (part === undefined) return
    const transition = element.getAnimations().find((animation) =>
      animation instanceof CSSTransition && animation.transitionProperty === event.propertyName
    )
    const first = (transition?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]
    ran.push(`${part} ${event.propertyName} ${String(first?.[event.propertyName])}`)
  }
  document.addEventListener("transitionrun", onRun)
  return { ran, stop: () => document.removeEventListener("transitionrun", onRun) }
}

describe("tooltip", () => {
  let mounted: Mounted | undefined
  let stop: (() => void) | undefined
  afterEach(async () => {
    stop?.()
    stop = undefined
    await mounted?.unmount()
    mounted = undefined
    document.documentElement.removeAttribute("dir")
  })

  const element = (id: string) => document.getElementById(id)!
  const shown = (id: string) => element(id).checkVisibility()
  const boxOf = (id: string) => element(id).getBoundingClientRect()
  const positionerOf = (id: string) => element(id).parentElement!
  const atRest = (id: string) => {
    expect(positionerOf(id).getAnimations({ subtree: true })).toEqual([])
  }
  const leave = () => userEvent.hover(document.body, { position: { x: 5, y: 5 } })

  it("shows on hover above its trigger, hides when the pointer leaves", async () => {
    mounted = await mount(Toolbar, { side: "top" })
    expect(shown("bold-popup")).toBe(false)

    await userEvent.hover(element("bold"))
    await until(() => {
      expect(shown("bold-popup")).toBe(true)
      const box = boxOf("bold-popup")
      const anchor = boxOf("bold")
      // Centred on the trigger, give or take the whole pixel the kit places it on.
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })
    expect(element("bold-popup").textContent).toBe("Make text bold")
    expect(shown("italic-popup")).toBe(false)

    await leave()
    await until(() => expect(shown("bold-popup")).toBe(false))
  })

  it("keeps the 4px gap on every side", async () => {
    const gaps = {
      top: (box: DOMRect, anchor: DOMRect) => anchor.top - box.bottom,
      bottom: (box: DOMRect, anchor: DOMRect) => box.top - anchor.bottom,
      left: (box: DOMRect, anchor: DOMRect) => anchor.left - box.right,
      right: (box: DOMRect, anchor: DOMRect) => box.left - anchor.right
    }
    for (const side of ["top", "bottom", "left", "right"] as const) {
      mounted = await mount(Toolbar, { side })
      await userEvent.hover(element("bold"))
      await until(() => {
        expect(shown("bold-popup")).toBe(true)
        expect(gaps[side](boxOf("bold-popup"), boxOf("bold"))).toBeCloseTo(4, 0)
      })
      await mounted.unmount()
    }
    mounted = undefined
  })

  it("fades and scales in, and out before it is hidden", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    const watch = watchTransitions()
    stop = watch.stop
    await userEvent.hover(element("bold"))
    await until(() => {
      expect(watch.ran.toSorted()).toEqual(["popup opacity 0", "popup scale 0.98"])
      atRest("shared-popup")
    })
    expect(getComputedStyle(element("shared-popup")).opacity).toBe("1")

    watch.ran.length = 0
    const place = boxOf("shared-popup")
    let leaving: { readonly shown: boolean; readonly top: number; readonly inTopLayer: string } | undefined
    element("shared-popup").addEventListener("transitionrun", () => {
      leaving ??= {
        shown: shown("shared-popup"),
        top: positionerOf("shared-popup").getBoundingClientRect().top,
        inTopLayer: getComputedStyle(positionerOf("shared-popup")).getPropertyValue("overlay")
      }
    })
    await leave()
    await until(() => expect(shown("shared-popup")).toBe(false))
    expect(watch.ran).toEqual(expect.arrayContaining(["popup opacity 1", "popup scale none"]))
    // It leaves from where it was, still in the top layer.
    expect(leaving).toEqual({ shown: true, top: place.top, inTopLayer: "auto" })
  })

  it("shows and hides at once for the keyboard", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    const watch = watchTransitions()
    stop = watch.stop
    await userEvent.keyboard("{Tab}")
    await until(() => expect(shown("shared-popup")).toBe(true))
    expect(getComputedStyle(element("shared-popup")).opacity).toBe("1")
    await userEvent.keyboard("{Escape}")
    await until(() => expect(shown("shared-popup")).toBe(false))
    expect(watch.ran).toEqual([])
  })

  it("shared by several triggers, slides from one to the next, and only then", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    const watch = watchTransitions()
    stop = watch.stop
    await userEvent.hover(element("bold"))
    await until(() => {
      expect(shown("shared-popup")).toBe(true)
      expect(watch.ran).toHaveLength(2)
      atRest("shared-popup")
    })
    watch.ran.length = 0
    await userEvent.hover(element("italic"))
    await until(() => {
      expect(element("shared-popup").textContent).toBe("Apply italic formatting to text")
      expect(watch.ran.some((run) => run.startsWith("positioner left"))).toBe(true)
      atRest("shared-popup")
      const box = boxOf("shared-popup")
      const anchor = boxOf("italic")
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })

    // Closed and opened again at another trigger, it appears there.
    await leave()
    await until(() => {
      expect(shown("shared-popup")).toBe(false)
      atRest("shared-popup")
    })
    watch.ran.length = 0
    await userEvent.hover(element("bold"))
    await until(() => {
      expect(shown("shared-popup")).toBe(true)
      expect(watch.ran).toHaveLength(2)
      atRest("shared-popup")
    })
    expect(watch.ran.toSorted()).toEqual(["popup opacity 0", "popup scale 0.98"])
  })

  for (
    const { dir, side } of [
      { dir: "ltr", side: "top" },
      { dir: "ltr", side: "bottom" },
      { dir: "ltr", side: "left" },
      { dir: "ltr", side: "right" },
      { dir: "ltr", side: "inline-start" },
      { dir: "rtl", side: "inline-end" }
    ] as const
  ) {
    it(`slides only along its triggers when its text changes size, on the ${side}, ${dir}`, async () => {
      document.documentElement.dir = dir
      mounted = await mount(Shared, { side }, { motion: true })
      await userEvent.hover(element("bold"))
      await until(() => {
        expect(shown("shared-popup")).toBe(true)
        expect(getComputedStyle(element("shared-popup")).opacity).toBe("1")
        atRest("shared-popup")
      })
      const small = boxOf("shared-popup")
      const watch = watchTransitions()
      stop = watch.stop
      await userEvent.hover(element("italic"))
      await until(() => {
        expect(element("shared-popup").textContent).toBe("Apply italic formatting to text")
        expect(watch.ran.length).toBeGreaterThan(0)
        atRest("shared-popup")
      })
      const box = boxOf("shared-popup")
      expect(box.height).toBeGreaterThan(small.height + 10)
      expect(box.width).toBeGreaterThan(small.width + 10)
      // A step away from the triggers would draw the larger popup over them until it ends.
      const along = side === "top" || side === "bottom" ? "left" : "top"
      expect(new Set(watch.ran.map((run) => run.split(" ").slice(0, 2).join(" ")))).toEqual(
        new Set([`positioner ${along}`])
      )
    })
  }

  it("comes back when it is opened again on its way out", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    await userEvent.hover(element("bold"))
    await until(() => {
      expect(shown("shared-popup")).toBe(true)
      expect(getComputedStyle(element("shared-popup")).opacity).toBe("1")
    })
    const reopened = new Promise<void>((resolve) => {
      element("shared-popup").addEventListener("transitionrun", () => {
        element("bold").focus({ focusVisible: true } as FocusOptions)
        resolve()
      }, { once: true })
    })
    await leave()
    await reopened
    await until(() => {
      expect(element("bold").hasAttribute("data-popup-open")).toBe(true)
      expect(shown("shared-popup")).toBe(true)
      expect(getComputedStyle(element("shared-popup")).opacity).toBe("1")
    })
  })

  it("does not submit the form around it, unless the caller made it a submit button", async () => {
    mounted = await mount(HintForm)
    await userEvent.click(element("help"))
    await userEvent.click(element("save"))
    await until(() => expect(element("submits").textContent).not.toBe("0"))
    expect(element("submits").textContent).toBe("1")
  })

  it("swaps with the next tooltip of its group at once, with no transition on either", async () => {
    mounted = await mount(Toolbar, { side: "top" }, { motion: true })
    await userEvent.hover(element("bold"))
    await until(() => {
      expect(shown("bold-popup")).toBe(true)
      expect(getComputedStyle(element("bold-popup")).opacity).toBe("1")
      atRest("bold-popup")
    })
    const watch = watchTransitions()
    stop = watch.stop
    await userEvent.hover(element("italic"))
    await until(() => {
      expect(shown("italic-popup")).toBe(true)
      expect(shown("bold-popup")).toBe(false)
    })
    expect(getComputedStyle(element("italic-popup")).opacity).toBe("1")
    expect(watch.ran).toEqual([])
  })

  it("moves at once with the keyboard focus", async () => {
    mounted = await mount(Shared, {}, { motion: true })
    await userEvent.keyboard("{Tab}")
    await until(() => expect(element("shared-popup").textContent).toBe("Make text bold"))
    const watch = watchTransitions()
    stop = watch.stop
    await userEvent.keyboard("{Tab}")
    await until(() => {
      expect(element("shared-popup").textContent).toBe("Apply italic formatting to text")
      const box = boxOf("shared-popup")
      const anchor = boxOf("italic")
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })
    expect(watch.ran).toEqual([])
  })
})
