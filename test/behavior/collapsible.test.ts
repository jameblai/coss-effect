import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { ChevronDownIcon } from "#lib/icons"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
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
    await mounted.settle()
    await mounted.settle()
    expect(panel()).not.toBeNull()
    const box = panel()!.getBoundingClientRect()
    expect(box.height).toBeGreaterThan(60)
    expect(box.top).toBeGreaterThanOrEqual(trigger().getBoundingClientRect().bottom)
    expect(trigger().getAttribute("aria-expanded")).toBe("true")
    expect(chevronRotate()).toBe("180deg")

    await userEvent.click(trigger())
    await mounted.settle()
    await mounted.settle()
    expect(panel()).toBeNull()
    expect(chevronRotate()).not.toBe("180deg")
  })

  it("toggles from the keyboard", async () => {
    mounted = await mount(RecoveryKeys, { disabled: false })
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger())
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    await mounted.settle()
    expect(panel()).not.toBeNull()
    await userEvent.keyboard(" ")
    await mounted.settle()
    await mounted.settle()
    expect(panel()).toBeNull()
  })

  /** The panel's height and state on every frame it was on the page, until `stop`. */
  const film = () => {
    const seen: Array<{ height: number; ending: boolean }> = []
    let done = false
    const look = () => {
      const element = panel()
      if (element !== null) {
        seen.push({
          height: element.getBoundingClientRect().height,
          ending: element.hasAttribute("data-ending-style")
        })
      }
      if (!done) requestAnimationFrame(look)
    }
    look()
    return { seen, stop: () => { done = true } }
  }

  it("grows open and shrinks shut, then leaves the page", async () => {
    mounted = await mount(RecoveryKeys, { disabled: false }, { motion: true })
    let started = false
    const observer = new MutationObserver(() => {
      started ||= panel()?.hasAttribute("data-starting-style") === true
    })
    observer.observe(document.body, { childList: true, subtree: true })
    const enter = film()
    await userEvent.click(trigger())
    await vi.waitFor(() => {
      expect(panel()!.getBoundingClientRect().height).toBeGreaterThan(60)
      expect(panel()!.hasAttribute("data-starting-style")).toBe(false)
      expect(panel()!.getBoundingClientRect().height).toBe(panel()!.scrollHeight)
      expect(panel()!.getAnimations()).toHaveLength(0)
    }, { timeout: 3000 })
    enter.stop()
    observer.disconnect()
    const resting = panel()!.getBoundingClientRect().height
    const between = ({ height }: { readonly height: number }) => height > 1 && height < resting - 1
    expect(started).toBe(true)
    expect(enter.seen.some(between)).toBe(true)

    const leave = film()
    await userEvent.click(trigger())
    await vi.waitFor(() => expect(panel()).toBeNull(), { timeout: 3000 })
    leave.stop()
    const ending = leave.seen.filter((frame) => frame.ending)
    expect(ending.some(between)).toBe(true)
    expect(ending.at(-1)!.height).toBeLessThan(ending[0]!.height)
  })

  it("does not open while disabled", async () => {
    mounted = await mount(RecoveryKeys, { disabled: true })
    expect(trigger().disabled).toBe(true)
    await userEvent.click(trigger(), { force: true })
    await mounted.settle()
    expect(panel()).toBeNull()
  })
})
