import { previewCardDefaults, PreviewCardPopup, PreviewCardTrigger } from "#ui/preview-card"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenPreview: { link: Schema.NullOr(Schema.String) },
  RequestedClosePreview: {}
})

const links = [
  { id: "typography", text: "Typography is the art of arranging type." },
  { id: "kerning", text: "Kerning is the space between two letters." }
] as const

const Article = Html.component({
  name: "Article",
  model: Schema.Struct({ open: Schema.Boolean, link: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, link: null }),
  update: {
    RequestedOpenPreview: ($, { link }) => $.evolve({ open: true, link }),
    RequestedClosePreview: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    PreviewCard(h, {
      props: { open: model.open, triggerId: model.link, ...previewCardDefaults },
      onEmit: {
        RequestedOpen: ({ triggerId }) => Message.RequestedOpenPreview({ link: triggerId }),
        RequestedClose: () => Message.RequestedClosePreview(),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.class("flex h-[30rem] items-center justify-center gap-8").children(
          links.map(({ id }) =>
            PreviewCardTrigger(h, previewCard, {
              element: h.a.attrs({ href: `#${id}`, id }),
              delay: 100,
              closeDelay: 50
            }).children(id)
          ),
          PreviewCardPopup(h, previewCard)?.children(
            links.find(({ id }) => id === previewCard.triggerId)?.text ?? ""
          )
        )
    })
})

// Long enough for a busy machine: every step waits for what it leads to.
const until = <T>(check: () => T | Promise<T>) => vi.waitFor(check, { timeout: 8000 })

/** Lengthens the transitions, so that a machine that skips frames still draws some of them midway. The next mount removes it. */
const slowMotion = () => {
  const style = document.createElement("style")
  style.textContent = "[data-slot=preview-card-content] { transition-duration: 600ms !important }"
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

describe("preview-card", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const popup = () => document.querySelector<HTMLElement>("[data-slot=preview-card-content]")
  const link = (id: string) => document.getElementById(id)!

  it("opens on hover below the link with a 4px gap, follows the next link, and closes when the pointer leaves", async () => {
    mounted = await mount(Article)
    expect(popup()).toBeNull()

    await userEvent.hover(link("typography"))
    await until(() => {
      expect(popup()!.textContent).toBe("Typography is the art of arranging type.")
      expect(link("typography").hasAttribute("data-popup-open")).toBe(true)
      const box = popup()!.getBoundingClientRect()
      const anchor = link("typography").getBoundingClientRect()
      expect(box.width).toBe(256)
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0)
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    })

    await userEvent.hover(link("kerning"))
    await until(() => {
      expect(popup()?.textContent).toBe("Kerning is the space between two letters.")
      const moved = popup()!.getBoundingClientRect()
      const next = link("kerning").getBoundingClientRect()
      expect(Math.abs(moved.left + moved.width / 2 - (next.left + next.width / 2))).toBeLessThanOrEqual(1)
    })

    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
    await until(() => expect(popup()).toBeNull())
  })

  it("opens on keyboard focus and closes on Escape", async () => {
    mounted = await mount(Article)
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(link("typography"))
    await until(() => expect(popup()).not.toBeNull())
    await userEvent.keyboard("{Escape}")
    await until(() => expect(popup()).toBeNull())
  })

  it("fades and scales in, and out before it is removed", async () => {
    mounted = await mount(Article, {}, { motion: true })
    slowMotion()
    const motion = watchMotion("preview-card-content")
    try {
      await userEvent.hover(link("typography"))
      await until(() => expect(popup()).not.toBeNull())
      expect(motion.seen.first).toEqual({ starting: true, opacity: "0", scale: "0.98" })
      await until(() => {
        expect(getComputedStyle(popup()!).opacity).toBe("1")
        expect(getComputedStyle(popup()!).scale).toBe("none")
      })
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])

      motion.seen.ran.clear()
      await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
      await until(() => expect(popup()).toBeNull())
      expect(motion.seen.ending).toBe(true)
      expect([...motion.seen.ran].toSorted()).toEqual(["opacity", "scale"])
    } finally {
      motion.stop()
    }
  })
})
