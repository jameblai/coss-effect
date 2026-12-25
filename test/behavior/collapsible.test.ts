import { ChevronDownIcon } from "#lib/icons"
import { Card, CardFooter, CardPanel } from "#ui/card"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const keys = ["4829-1735-6621", "9182-6407-5532", "3051-7924-9018"]

const Message = UiSchema.TaggedEnum({
  ToggledRecoveryKeys: { open: Schema.Boolean }
})

const RecoveryKeys = Html.component({
  name: "RecoveryKeys",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, disabled: Schema.Boolean }),
  message: Message
}).make({
  init: ($) => ({ open: false, disabled: $.props.disabled }),
  update: {
    ToggledRecoveryKeys: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Collapsible(h, {
      props: { open: model.open, disabled: model.disabled },
      onEmit: {
        Toggled: ({ open }) => Message.ToggledRecoveryKeys({ open }),
        Settled: () => undefined
      },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible).children(
          CollapsibleTrigger(h, collapsible, {
            class: "inline-flex items-center gap-2 font-medium text-sm data-panel-open:[&_svg]:rotate-180"
          }).children("Show recovery keys", ChevronDownIcon(h, { class: "size-4" })),
          CollapsiblePanel(h, collapsible)?.children(
            h.ul.class("flex flex-col gap-1 py-2 text-muted-foreground text-sm").children(
              keys.map((key) => h.li.class("rounded-sm bg-muted px-2 py-1 font-mono").children(key))
            )
          )
        )
    })
})

/** Waits for a condition, as long as a busy machine may need. */
const waitFor = (assertion: () => void) => vi.waitFor(assertion, { timeout: 5000 })

describe("collapsible", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const trigger = () => document.querySelector<HTMLButtonElement>("[data-slot=collapsible-trigger]")!
  const panel = () => document.querySelector<HTMLElement>("[data-slot=collapsible-panel]")
  const chevronRotate = () => getComputedStyle(trigger().querySelector("svg")!).rotate

  it("opens and closes from clicks, with the panel laid out under the trigger", async () => {
    mounted = await mount(RecoveryKeys, { disabled: false })
    expect(panel()).toBeNull()
    expect(trigger().getAttribute("aria-expanded")).toBe("false")

    await userEvent.click(trigger())
    await waitFor(() => {
      expect(panel()).not.toBeNull()
      const box = panel()!.getBoundingClientRect()
      expect(box.height).toBeGreaterThan(60)
      expect(box.top).toBeGreaterThanOrEqual(trigger().getBoundingClientRect().bottom)
      expect(trigger().getAttribute("aria-expanded")).toBe("true")
      expect(chevronRotate()).toBe("180deg")
    })

    await userEvent.click(trigger())
    await waitFor(() => {
      expect(panel()).toBeNull()
      expect(chevronRotate()).not.toBe("180deg")
    })
  })

  it("toggles from the keyboard", async () => {
    mounted = await mount(RecoveryKeys, { disabled: false })
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(panel()).not.toBeNull())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(panel()).toBeNull())
  })

  /** The panel's height at the start, halfway and at the end of each height transition, read as it starts. */
  const watchHeights = () => {
    const seen: Array<{ heights: ReadonlyArray<number>; ending: boolean }> = []
    const known = new WeakSet<Animation>()
    const observer = new MutationObserver(() => {
      for (const animation of panel()?.getAnimations() ?? []) {
        if (
          !(animation instanceof CSSTransition) || animation.transitionProperty !== "height" || known.has(animation)
        ) continue
        known.add(animation)
        const duration = Number(animation.effect!.getComputedTiming().duration)
        const heights = [0, 0.5, 0.999].map((part) => {
          animation.currentTime = duration * part
          return panel()!.getBoundingClientRect().height
        })
        seen.push({ heights, ending: panel()!.hasAttribute("data-ending-style") })
      }
    })
    observer.observe(document.body, { attributes: true, childList: true, subtree: true })
    return { seen, stop: () => observer.disconnect() }
  }

  it("grows open and shrinks shut, then leaves the page", async () => {
    mounted = await mount(RecoveryKeys, { disabled: false }, { motion: true })
    let started = false
    const observer = new MutationObserver(() => {
      started ||= panel()?.hasAttribute("data-starting-style") === true
    })
    observer.observe(document.body, { childList: true, subtree: true })
    const transitions = watchHeights()
    await userEvent.click(trigger())
    await waitFor(() => {
      expect(panel()!.getBoundingClientRect().height).toBeGreaterThan(60)
      expect(panel()!.hasAttribute("data-starting-style")).toBe(false)
      expect(panel()!.getBoundingClientRect().height).toBe(panel()!.scrollHeight)
      expect(panel()!.getAnimations()).toHaveLength(0)
    })
    observer.disconnect()
    expect(started).toBe(true)
    const resting = panel()!.getBoundingClientRect().height

    await userEvent.click(trigger())
    await waitFor(() => expect(panel()).toBeNull())
    transitions.stop()
    expect(transitions.seen.map(({ ending }) => ending)).toEqual([false, true])
    const [opening, closing] = transitions.seen.map(({ heights }) => heights)
    for (const [low, middle, high] of [opening!, [...closing!].reverse()]) {
      expect(low).toBeLessThan(2)
      expect(middle).toBeGreaterThan(10)
      expect(middle).toBeLessThan(resting - 10)
      expect(high).toBeGreaterThan(resting - 2)
    }
  })

  it("opens from a trigger in a card's footer, with the card as the outermost element", async () => {
    const Details = Html.component({
      name: "Details",
      model: Schema.Struct({ open: Schema.Boolean }),
      message: Message
    }).make({
      init: () => ({ open: false }),
      update: { ToggledRecoveryKeys: ($, { open }) => $.evolve({ open }) },
      view: (h, model) =>
        Collapsible(h, {
          props: { open: model.open },
          onEmit: {
            Toggled: ({ open }) => Message.ToggledRecoveryKeys({ open }),
            Settled: () => undefined
          },
          view: (collapsible) =>
            Card(h).children(
              CardPanel(h).children("Order 1042", CollapsiblePanel(h, collapsible)?.children("Two items")),
              CardFooter(h).children(CollapsibleTrigger(h, collapsible).children("Details"))
            )
        })
    })
    mounted = await mount(Details)
    const card = mounted.container.firstElementChild!
    expect(card.getAttribute("data-slot")).toBe("card")
    expect(Array.from(card.children, (child) => child.getAttribute("data-slot"))).toEqual(["card-panel", "card-footer"])
    await userEvent.click(trigger())
    await waitFor(() => {
      expect(panel()?.getBoundingClientRect().height).toBeGreaterThan(10)
      expect(trigger().getAttribute("aria-controls")).toBe(panel()!.id)
    })
    await userEvent.click(trigger())
    await waitFor(() => expect(panel()).toBeNull())
  })

  it("does not open while disabled", async () => {
    mounted = await mount(RecoveryKeys, { disabled: true })
    expect(trigger().disabled).toBe(true)
    await userEvent.click(trigger(), { force: true })
    await mounted.settle()
    expect(panel()).toBeNull()
  })
})
