import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  PopoverClose,
  popoverDefaults,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger
} from "#ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenNotifications: {},
  RequestedCloseNotifications: {}
})

const Notifications = Html.component({
  name: "Notifications",
  props: Schema.Struct({ side: Schema.Literals(["top", "bottom", "left", "right"]) }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenNotifications: ($) => $.evolve({ open: true }),
    RequestedCloseNotifications: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, side: h.props.side, ...popoverDefaults },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenNotifications(),
        RequestedClose: () => Message.RequestedCloseNotifications(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class("flex h-[30rem] items-center justify-center").children(
          Button(h, { element: PopoverTrigger(h, popover), variant: "outline" }).children("Open Popover"),
          PopoverPopup(h, popover, { class: "w-80" })?.children(
            Button(h, {
              element: PopoverClose(h, popover, { class: "absolute end-2 top-2" }),
              size: "icon",
              variant: "ghost"
            }).attr("aria-label", "Close").children(XIcon(h)),
            h.div.class("mb-2").children(
              PopoverTitle(h, popover, { class: "text-base" }).children("Notifications"),
              PopoverDescription(h, popover).children("You are all caught up. Good job!")
            ),
            Button(h, { element: PopoverClose(h, popover), variant: "outline" }).children("Close")
          )
        )
    })
})

// A bar laid over the page, which hides and lets presses through. Only its button is there.
const Overlay = Html.component({
  name: "Overlay",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenNotifications: ($) => $.evolve({ open: true }),
    RequestedCloseNotifications: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, ...popoverDefaults },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenNotifications(),
        RequestedClose: () => Message.RequestedCloseNotifications(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class("pointer-events-none invisible flex h-[30rem] items-center justify-center").children(
          PopoverTrigger(h, popover, { class: "pointer-events-auto visible" }).children("Open Popover"),
          PopoverPopup(h, popover)?.children(PopoverClose(h, popover).children("Close"))
        )
    })
})

const panels = [
  { id: "notifications", label: "Notifications", text: "You have no new notifications." },
  { id: "profile", label: "Profile", text: "Mark Andersson, Product Designer, on the design systems team." },
  { id: "archive", label: "Archive", text: "Nothing here." }
] as const

const Header = Html.component({
  name: "Header",
  props: Schema.Struct({ side: Schema.Literals(["top", "bottom"]), openOnHover: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, panel: Schema.NullOr(Schema.String) }),
  message: UiSchema.TaggedEnum({ RequestedOpenPanel: { panel: Schema.NullOr(Schema.String) }, RequestedClosePanel: {} })
}).make({
  init: () => ({ open: false, panel: null }),
  update: {
    RequestedOpenPanel: ($, { panel }) => $.evolve({ open: true, panel }),
    RequestedClosePanel: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, triggerId: model.panel, side: h.props.side, ...popoverDefaults },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ({ _tag: "RequestedOpenPanel" as const, panel: triggerId }),
        RequestedClose: () => ({ _tag: "RequestedClosePanel" as const }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class("flex h-[30rem] items-center justify-center gap-2").children(
          panels.map(({ id, label }) => {
            const disabled = id === "archive"
            return Button(h, {
              element: PopoverTrigger(h, popover, {
                element: h.button.id(id),
                openOnHover: h.props.openOnHover,
                delay: 50,
                disabled
              }),
              props: { disabled },
              variant: "outline"
            }).children(label)
          }),
          PopoverPopup(h, popover)?.children(panels.find(({ id }) => id === popover.triggerId)?.text ?? "")
        )
    })
})

const steps = [
  { id: "draft", text: "Draft" },
  { id: "review", text: "Two people have to read the change and approve it before it can be published." }
] as const

// The triggers stand in a line along the popup's edge, all as wide and as high: that edge has no reason to move.
const Steps = Html.component({
  name: "Steps",
  props: Schema.Struct({ side: Schema.Literals(["top", "bottom", "left", "right", "inline-start", "inline-end"]) }),
  model: Schema.Struct({ open: Schema.Boolean, step: Schema.NullOr(Schema.String) }),
  message: UiSchema.TaggedEnum({ RequestedOpenStep: { step: Schema.NullOr(Schema.String) }, RequestedCloseStep: {} })
}).make({
  init: () => ({ open: false, step: null }),
  update: {
    RequestedOpenStep: ($, { step }) => $.evolve({ open: true, step }),
    RequestedCloseStep: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, triggerId: model.step, ...popoverDefaults, align: "start", side: h.props.side },
      onEmit: {
        RequestedOpen: ({ triggerId }) => ({ _tag: "RequestedOpenStep" as const, step: triggerId }),
        RequestedClose: () => ({ _tag: "RequestedCloseStep" as const }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div
          .class("flex h-[30rem] items-center justify-center gap-2")
          .class(h.props.side === "top" || h.props.side === "bottom" ? "flex-row" : "flex-col")
          .children(
            steps.map(({ id }) =>
              Button(h, { element: PopoverTrigger(h, popover, { element: h.button.id(id) }), class: "w-24" }).children(
                id
              )
            ),
            PopoverPopup(h, popover)?.children(
              h.p.class("max-w-48").children(steps.find(({ id }) => id === popover.triggerId)?.text ?? "")
            )
          )
    })
})

// Long enough for a busy machine: every step waits for what it leads to.
const until = <T>(check: () => T | Promise<T>) => vi.waitFor(check, { timeout: 8000 })

/** Lengthens the transitions, so that a machine that skips frames still draws some of them midway. The next mount removes it. */
const slowMotion = () => {
  const style = document.createElement("style")
  style.textContent =
    "[data-slot=popover-positioner], [data-slot=popover-popup], [data-slot=popover-viewport], [data-slot=popover-viewport] > * { transition-duration: 600ms !important }"
  document.body.append(style)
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

describe("popover", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    document.documentElement.removeAttribute("dir")
  })

  const popup = () => document.querySelector<HTMLElement>("[data-slot=popover-popup]")
  const trigger = () => document.querySelector<HTMLElement>("[data-slot=popover-trigger]")!

  it("opens from the trigger below it, and closes from its buttons, Escape and a press outside", async () => {
    mounted = await mount(Notifications, { side: "bottom" })
    expect(popup()).toBeNull()

    await userEvent.click(trigger())
    await until(() => {
      expect(trigger().getAttribute("aria-expanded")).toBe("true")
      const box = popup()!.getBoundingClientRect()
      const anchor = trigger().getBoundingClientRect()
      expect(box.width).toBe(320)
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
      // Focus moves into the popup, to the first button Tab reaches.
      expect(popup()!.contains(document.activeElement)).toBe(true)
    })

    await userEvent.click(document.querySelector<HTMLElement>("[data-slot=popover-close]:not([aria-label])")!)
    await until(() => {
      expect(popup()).toBeNull()
      expect(document.activeElement).toBe(trigger())
    })

    await userEvent.click(trigger())
    await until(() => expect(popup()).not.toBeNull())
    await userEvent.keyboard("{Escape}")
    await until(() => expect(popup()).toBeNull())

    await userEvent.click(trigger())
    await until(() => expect(popup()).not.toBeNull())
    await userEvent.click(document.querySelector<HTMLElement>("[data-slot=popover-close][aria-label=Close]")!)
    await until(() => expect(popup()).toBeNull())

    await userEvent.click(trigger())
    await until(() => expect(popup()).not.toBeNull())
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await until(() => expect(popup()).toBeNull())
  })

  it("shows and takes presses in a bar that hides and lets them through", async () => {
    mounted = await mount(Overlay)
    await userEvent.click(trigger())
    await until(() => expect(popup()?.checkVisibility({ visibilityProperty: true })).toBe(true))
    const { left, top } = popup()!.getBoundingClientRect()
    expect(popup()!.contains(document.elementFromPoint(left + 5, top + 5))).toBe(true)
    await userEvent.click(document.querySelector<HTMLElement>("[data-slot=popover-close]")!)
    await until(() => expect(popup()).toBeNull())
  })

  it("keeps the 4px gap on every side", async () => {
    const gaps = {
      top: (box: DOMRect, anchor: DOMRect) => anchor.top - box.bottom,
      bottom: (box: DOMRect, anchor: DOMRect) => box.top - anchor.bottom,
      left: (box: DOMRect, anchor: DOMRect) => anchor.left - box.right,
      right: (box: DOMRect, anchor: DOMRect) => box.left - anchor.right
    }
    for (const side of ["top", "bottom", "left", "right"] as const) {
      mounted = await mount(Notifications, { side })
      await userEvent.click(trigger())
      await until(() => {
        const box = popup()!.getBoundingClientRect()
        expect(gaps[side](box, trigger().getBoundingClientRect())).toBeCloseTo(4, 0)
        // The content is laid out at its own width, not squeezed by the positioner.
        expect(box.width).toBe(320)
      })
      await mounted.unmount()
    }
    mounted = undefined
  })

  it("fades and scales in, and is removed when it closes", async () => {
    mounted = await mount(Notifications, { side: "bottom" }, { motion: true })
    slowMotion()
    const motion = watchMotion("popover-popup")
    try {
      await userEvent.click(trigger())
      await until(() => expect(popup()).not.toBeNull())
      expect(motion.seen.first).toEqual({ starting: true, opacity: "0", scale: "0.98" })
      await until(() => {
        expect(getComputedStyle(popup()!).opacity).toBe("1")
        expect(getComputedStyle(popup()!).scale).toBe("none")
      })
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])

      // This design has no exit transition for a popover: it goes at once.
      motion.seen.ran.clear()
      await userEvent.keyboard("{Escape}")
      await until(() => expect(popup()).toBeNull())
      expect(motion.seen.ending).toBe(true)
      expect([...motion.seen.ran]).toEqual([])
    } finally {
      motion.stop()
    }
  })

  it("opens on hover and closes when the pointer leaves", async () => {
    mounted = await mount(Header, { side: "bottom", openOnHover: true })
    await userEvent.hover(document.getElementById("profile")!)
    await until(() => expect(popup()?.textContent).toContain("Mark Andersson"))
    // A hover takes no focus.
    expect(popup()!.contains(document.activeElement)).toBe(false)
    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
    await until(() => expect(popup()).toBeNull())
  })

  it("doesn't open from a disabled trigger", async () => {
    mounted = await mount(Header, { side: "bottom", openOnHover: true })
    const archive = document.getElementById("archive")!
    await userEvent.click(archive, { force: true })
    // The next trigger opens it, so the disabled one had its chance.
    await userEvent.click(document.getElementById("profile")!)
    await until(() => expect(popup()?.textContent).toContain("Mark Andersson"))
    expect(archive.hasAttribute("disabled")).toBe(true)
    expect(archive.hasAttribute("data-popup-open")).toBe(false)
  })

  for (const side of ["bottom", "top"] as const) {
    it(`resizes and cross-fades as it moves between triggers, on the ${side}`, async () => {
      mounted = await mount(Header, { side, openOnHover: false }, { motion: true })
      slowMotion()
      const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=popover-${name}]`)
      await userEvent.click(document.getElementById("notifications")!)
      await until(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
      const element = popup()!
      const before = element.getBoundingClientRect().width

      const ran = new Set<string>()
      const onRun = (event: TransitionEvent) => {
        const target = event.target as Element
        const name = target.getAttribute("data-slot") ??
          (target.hasAttribute("data-previous")
            ? "previous"
            : target.hasAttribute("data-current")
            ? "current"
            : "other")
        ran.add(`${name} ${event.propertyName}`)
      }
      const widths = new Set<number>()
      const gaps = new Set<number>()
      let previous: string | null = null
      let direction: string | null = null
      const observer = new MutationObserver(() => {
        previous ??= document.querySelector("[data-previous]")?.textContent || null
        direction ??= slot("viewport")?.getAttribute("data-activation-direction") ?? null
      })
      observer.observe(document.body, { attributes: true, childList: true, subtree: true })
      document.addEventListener("transitionrun", onRun)
      const profile = document.getElementById("profile")!
      let sampling = true
      const sample = () => {
        if (!sampling) return
        const box = element.getBoundingClientRect()
        const anchor = profile.getBoundingClientRect()
        widths.add(box.width)
        gaps.add(Math.round(side === "top" ? anchor.top - box.bottom : box.top - anchor.bottom))
        // After the frame, once the kit has placed the popup for its new size: what is painted.
        requestAnimationFrame(() => setTimeout(sample))
      }
      sample()
      try {
        await userEvent.click(profile)
        await until(() => {
          expect(slot("viewport")!.querySelector("[data-current]")!.textContent).toContain("Mark Andersson")
          expect(ran).toContain("popover-popup width")
          expect(document.querySelector("[data-previous]")).toBeNull()
          expect(slot("viewport")!.hasAttribute("data-transitioning")).toBe(false)
        })
      } finally {
        sampling = false
        observer.disconnect()
        document.removeEventListener("transitionrun", onRun)
      }
      expect(popup()).toBe(element)
      expect(previous).toBe("You have no new notifications.")
      expect(direction).toContain("right")
      expect([...ran]).toEqual(
        expect.arrayContaining(["current opacity", "previous opacity", "popover-positioner left"])
      )
      const after = element.getBoundingClientRect().width
      expect(after).toBeGreaterThan(before + 20)
      expect([...widths].some((width) => width > before + 1 && width < after - 1)).toBe(true)
      // The edge that faces the triggers never moves.
      expect([...gaps]).toEqual([4])
    })
  }

  for (
    const { dir, edge, side } of [
      { dir: "ltr", edge: "top", side: "top" },
      { dir: "ltr", edge: "bottom", side: "bottom" },
      { dir: "ltr", edge: "left", side: "left" },
      { dir: "ltr", edge: "right", side: "right" },
      { dir: "ltr", edge: "left", side: "inline-start" },
      { dir: "rtl", edge: "left", side: "inline-end" }
    ] as const
  ) {
    it(`keeps its edge at the triggers in every frame as its width and height change, on the ${side}, ${dir}`, async () => {
      document.documentElement.dir = dir
      mounted = await mount(Steps, { side }, { motion: true })
      slowMotion()
      const button = (id: string) => document.getElementById(id)!
      await userEvent.click(button("draft"))
      await until(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
      const element = popup()!
      const gap = () => {
        const box = element.getBoundingClientRect()
        const anchor = button("draft").getBoundingClientRect()
        return edge === "top"
          ? anchor.top - box.bottom
          : edge === "bottom"
          ? box.top - anchor.bottom
          : edge === "left"
          ? anchor.left - box.right
          : box.left - anchor.right
      }
      // A step's text in the settled popup, and what the popup measured in every painted frame on the way there.
      const moveTo = async (index: 0 | 1) => {
        const frames: Array<{ readonly gap: number; readonly width: number; readonly height: number }> = []
        let sampling = true
        const sample = () => {
          if (!sampling) return
          const { height, width } = element.getBoundingClientRect()
          frames.push({ gap: gap(), height, width })
          requestAnimationFrame(() => setTimeout(sample))
        }
        sample()
        try {
          await userEvent.click(button(steps[index].id))
          await until(() => {
            expect(element.querySelector("[data-current]")!.textContent).toBe(steps[index].text)
            expect(document.querySelector("[data-previous]")).toBeNull()
            expect(element.getAnimations()).toEqual([])
          })
        } finally {
          sampling = false
        }
        return frames
      }
      const small = element.getBoundingClientRect()
      const grown = await moveTo(1)
      const large = element.getBoundingClientRect()
      // At rest after a move, it follows its trigger with no transition, as the page scrolls or its content changes.
      await until(() => {
        const positioner = document.querySelector("[data-slot=popover-positioner]")!
        expect(positioner.getAttribute("data-instant")).toBe("trigger-change")
        expect(getComputedStyle(positioner).transitionProperty).toBe("none")
      })
      const shrunk = await moveTo(0)
      expect(large.width).toBeGreaterThan(small.width + 50)
      expect(large.height).toBeGreaterThan(small.height + 20)
      for (const frames of [grown, shrunk]) {
        expect(frames.some(({ width }) => width > small.width + 1 && width < large.width - 1)).toBe(true)
        expect(frames.some(({ height }) => height > small.height + 1 && height < large.height - 1)).toBe(true)
        expect(Math.min(...frames.map((frame) => frame.gap))).toBeGreaterThan(3)
        expect(Math.max(...frames.map((frame) => frame.gap))).toBeLessThan(5)
      }
    })
  }
})
