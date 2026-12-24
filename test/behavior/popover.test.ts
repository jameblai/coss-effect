import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { PopoverClose, PopoverDescription, PopoverPopup, PopoverTitle, PopoverTrigger, popoverDefaults } from "#ui/popover"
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
              disabled,
              variant: "outline"
            }).children(label)
          }),
          PopoverPopup(h, popover)?.children(panels.find(({ id }) => id === popover.triggerId)?.text ?? "")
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

describe("popover", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const popup = () => document.querySelector<HTMLElement>("[data-slot=popover-popup]")
  const trigger = () => document.querySelector<HTMLElement>("[data-slot=popover-trigger]")!

  it("opens from the trigger below it, and closes from its buttons, Escape and a press outside", async () => {
    mounted = await mount(Notifications, { side: "bottom" })
    expect(popup()).toBeNull()

    await userEvent.click(trigger())
    await vi.waitFor(() => {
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
    await vi.waitFor(() => expect(popup()).toBeNull())
    expect(document.activeElement).toBe(trigger())

    await userEvent.click(trigger())
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(popup()).toBeNull())

    await userEvent.click(trigger())
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await userEvent.click(document.querySelector<HTMLElement>("[data-slot=popover-close][aria-label=Close]")!)
    await vi.waitFor(() => expect(popup()).toBeNull())

    await userEvent.click(trigger())
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await vi.waitFor(() => expect(popup()).toBeNull())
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
      await vi.waitFor(() => {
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
    const motion = watchMotion("popover-popup")
    try {
      await userEvent.click(trigger())
      await vi.waitFor(() => expect(popup()).not.toBeNull())
      expect(motion.seen.first).toEqual({ starting: true, opacity: "0", scale: "0.98" })
      await vi.waitFor(() => {
        expect(getComputedStyle(popup()!).opacity).toBe("1")
        expect(getComputedStyle(popup()!).scale).toBe("none")
      })
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])

      // This design has no exit transition for a popover: it goes at once.
      motion.seen.ran.clear()
      await userEvent.keyboard("{Escape}")
      await vi.waitFor(() => expect(popup()).toBeNull())
      expect(motion.seen.ending).toBe(true)
      expect([...motion.seen.ran]).toEqual([])
    } finally {
      motion.stop()
    }
  })

  it("opens on hover and closes when the pointer leaves", async () => {
    mounted = await mount(Header, { side: "bottom", openOnHover: true })
    await userEvent.hover(document.getElementById("profile")!)
    await vi.waitFor(() => expect(popup()?.textContent).toContain("Mark Andersson"))
    // A hover takes no focus.
    expect(popup()!.contains(document.activeElement)).toBe(false)
    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
    await vi.waitFor(() => expect(popup()).toBeNull())
  })

  it("doesn't open from a disabled trigger", async () => {
    mounted = await mount(Header, { side: "bottom", openOnHover: true })
    const archive = document.getElementById("archive")!
    await userEvent.click(archive, { force: true })
    // The next trigger opens it, so the disabled one had its chance.
    await userEvent.click(document.getElementById("profile")!)
    await vi.waitFor(() => expect(popup()?.textContent).toContain("Mark Andersson"))
    expect(archive.hasAttribute("disabled")).toBe(true)
    expect(archive.hasAttribute("data-popup-open")).toBe(false)
  })

  for (const side of ["bottom", "top"] as const) {
    it(`resizes and cross-fades as it moves between triggers, on the ${side}`, async () => {
      mounted = await mount(Header, { side, openOnHover: false }, { motion: true })
      const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=popover-${name}]`)
      await userEvent.click(document.getElementById("notifications")!)
      await vi.waitFor(() => expect(getComputedStyle(popup()!).opacity).toBe("1"))
      const element = popup()!
      const before = element.getBoundingClientRect().width

      const ran = new Set<string>()
      const onRun = (event: TransitionEvent) => {
        const target = event.target as Element
        const name = target.getAttribute("data-slot") ??
          (target.hasAttribute("data-previous") ? "previous" : target.hasAttribute("data-current") ? "current" : "other")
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
        const box = element.getBoundingClientRect()
        const anchor = profile.getBoundingClientRect()
        widths.add(box.width)
        gaps.add(Math.round(side === "top" ? anchor.top - box.bottom : box.top - anchor.bottom))
        if (sampling) requestAnimationFrame(sample)
      }
      sample()
      try {
        await userEvent.click(profile)
        await vi.waitFor(() => {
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
})
