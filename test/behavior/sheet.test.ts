import { Button } from "#ui/button"
import {
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger
} from "#ui/sheet"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenProfileSheet: {},
  RequestedCloseProfileSheet: {},
  ClickedSave: {}
})

const Side = Schema.Literals(["right", "left", "top", "bottom"])

const Profile = Html.component({
  name: "Profile",
  props: Schema.Struct({
    side: Side,
    variant: Schema.Literals(["default", "inset"]),
    tall: Schema.Boolean,
    keepMounted: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Boolean, saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ open: false, saves: 0 }),
  update: {
    RequestedOpenProfileSheet: ($) => $.evolve({ open: true }),
    RequestedCloseProfileSheet: ($) => $.evolve({ open: false }),
    ClickedSave: ($) => $.evolve({ open: false, saves: $.model.saves + 1 })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open, keepMounted: h.props.keepMounted },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenProfileSheet(),
        RequestedClose: () => Message.RequestedCloseProfileSheet(),
        Settled: () => undefined
      },
      view: (sheet) =>
        h.div.children(
          Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open Sheet"),
          h.output.children(String(model.saves)),
          SheetPopup(h, sheet, { side: h.props.side, variant: h.props.variant })?.children(
            SheetHeader(h).children(
              SheetTitle(h, sheet).children("Edit profile"),
              SheetDescription(h, sheet).children("Make changes to your profile here.")
            ),
            SheetPanel(h, { children: [h.div.class(h.props.tall ? "h-[2000px]" : "h-40").children("Body")] }),
            SheetFooter(h).children(
              Button(h, { element: SheetClose(h, sheet), variant: "ghost" }).children("Cancel"),
              Button(h, { onPress: Message.ClickedSave() }).attr("data-test", "save").children("Save")
            )
          )
        )
    })
})

type Side = typeof Side.Type

const props = (
  side: Side,
  options: { variant?: "default" | "inset"; tall?: boolean; keepMounted?: boolean } = {}
) => ({
  side,
  variant: options.variant ?? "default",
  tall: options.tall ?? false,
  keepMounted: options.keepMounted ?? false
})

/** Waits for a condition. A loaded machine can take far longer than the transition it waits for. */
const until = <T>(check: () => T | Promise<T>): Promise<T> => vi.waitFor(check, { timeout: 8000 })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=sheet-${name}]`)
const popup = () => slot("popup")
const trigger = () => slot("trigger")!

const NotesMessage = UiSchema.TaggedEnum({
  RequestedOpenNote: { trigger: Schema.NullOr(Schema.String) },
  RequestedCloseNote: {}
})

/** Two triggers for one popup, which shows the one that opened it. */
const Notes = Html.component({
  name: "Notes",
  model: Schema.Struct({ open: Schema.Boolean, trigger: Schema.NullOr(Schema.String) }),
  message: NotesMessage
}).make({
  init: () => ({ open: false, trigger: null }),
  update: {
    RequestedOpenNote: ($, { trigger }) => $.evolve({ open: true, trigger }),
    RequestedCloseNote: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open, triggerId: model.trigger },
      onEmit: {
        RequestedOpen: ({ triggerId }) => NotesMessage.RequestedOpenNote({ trigger: triggerId }),
        RequestedClose: () => NotesMessage.RequestedCloseNote(),
        Settled: () => undefined
      },
      view: (sheet) =>
        h.div.children(
          SheetTrigger(h, sheet, { element: h.button.id("first") }).children("First"),
          SheetTrigger(h, sheet, { class: "underline", element: h.button.id("second") }).children("Second"),
          SheetPopup(h, sheet)?.children(
            h.p.children(model.trigger),
            SheetClose(h, sheet, { class: "underline" }).children("Done")
          )
        )
    })
})

describe("sheet", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const openSheet = async () => {
    await userEvent.click(trigger())
    await until(() => expect(popup()?.contains(document.activeElement)).toBe(true))
    await mounted!.settle()
  }
  const closed = () => until(() => expect(popup()).toBeNull())

  it("several triggers: it opens for the one pressed, and focus goes back there", async () => {
    mounted = await mount(Notes)
    const second = document.querySelector<HTMLElement>("#second.underline")!
    await userEvent.click(second)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=sheet-popup] p")?.textContent).toBe("second"))
    expect(second.hasAttribute("data-popup-open")).toBe(true)
    expect(document.getElementById("first")!.hasAttribute("data-popup-open")).toBe(false)
    await userEvent.click(document.querySelector("[data-slot=sheet-close].underline")!)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=sheet-popup]")).toBeNull())
    expect(document.activeElement).toBe(second)
  })

  it("closes from Cancel, the corner button, Escape and a press outside, and gives focus back to its trigger", async () => {
    mounted = await mount(Profile, props("right"))
    expect(popup()).toBeNull()

    const closings: ReadonlyArray<() => Promise<void>> = [
      () => userEvent.click(slot("close")!),
      () => userEvent.click(document.querySelector("[data-slot=sheet-popup] > [aria-label=Close]")!),
      () => userEvent.keyboard("{Escape}"),
      () => userEvent.click(slot("viewport")!, { position: { x: 20, y: 20 } })
    ]
    for (const close of closings) {
      await openSheet()
      expect(popup()!.getAttribute("role")).toBe("dialog")
      expect(popup()!.getAttribute("aria-labelledby")).toBe(slot("title")!.id)
      expect(popup()!.getAttribute("aria-describedby")).toBe(slot("description")!.id)
      await close()
      await closed()
      await until(() => expect(document.activeElement).toBe(trigger()))
    }
    expect(document.querySelector("output")!.textContent).toBe("0")
  })

  it("stays open on a press inside, and the caller's own button works in it", async () => {
    mounted = await mount(Profile, props("right"))
    await openSheet()
    await userEvent.click(slot("title")!)
    await mounted.settle()
    expect(popup()!.hasAttribute("data-open")).toBe(true)

    await userEvent.click(document.querySelector("[data-test=save]")!)
    await closed()
    expect(document.querySelector("output")!.textContent).toBe("1")
  })

  it("lies along its edge of the screen, with a gap around it when inset", async () => {
    const edges = {
      right: (box: DOMRect) => [innerWidth - box.right, box.top, innerHeight - box.bottom],
      left: (box: DOMRect) => [box.left, box.top, innerHeight - box.bottom],
      top: (box: DOMRect) => [box.top, box.left, innerWidth - box.right],
      bottom: (box: DOMRect) => [innerHeight - box.bottom, box.left, innerWidth - box.right]
    }
    for (const side of ["right", "left", "top", "bottom"] as const) {
      for (const [variant, gap] of [["default", 0], ["inset", 16]] as const) {
        mounted = await mount(Profile, props(side, { variant }))
        await openSheet()
        const box = popup()!.getBoundingClientRect()
        expect(edges[side](box)).toEqual([gap, gap, gap])
        if (side === "right" || side === "left") expect(box.width).toBe(448)
        else expect(box.height).toBeLessThan(innerHeight / 2)
        await mounted.unmount()
        mounted = undefined
      }
    }
  })

  it("scrolls a panel taller than the screen between its header and its footer", async () => {
    mounted = await mount(Profile, props("right", { tall: true }))
    await openSheet()
    const viewport = popup()!.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!
    expect(popup()!.getBoundingClientRect().height).toBe(innerHeight)
    expect(slot("footer")!.getBoundingClientRect().bottom).toBeCloseTo(innerHeight, 0)
    expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)

    viewport.focus()
    await userEvent.keyboard("{End}")
    await until(() => expect(viewport.scrollTop).toBeGreaterThan(0))
    expect(slot("header")!.getBoundingClientRect().top).toBe(0)
  })

  it("hides instead of leaving the document when kept mounted, and still slides in and out", async () => {
    mounted = await mount(Profile, props("right", { keepMounted: true }), { motion: true })
    const kept = popup()!
    expect(kept.checkVisibility()).toBe(false)
    const ran: Array<string> = []
    const onRun = (event: TransitionEvent) => {
      if (event.target === kept) ran.push(event.propertyName)
    }
    document.addEventListener("transitionrun", onRun)
    try {
      for (let index = 0; index < 2; index++) {
        await userEvent.click(trigger())
        await until(() => {
          expect(kept.checkVisibility()).toBe(true)
          expect(getComputedStyle(kept)).toMatchObject({ opacity: "1", translate: "none" })
        })
        expect(kept.getBoundingClientRect().right).toBe(innerWidth)
        expect(ran).toEqual(expect.arrayContaining(["opacity", "translate"]))

        ran.length = 0
        await userEvent.keyboard("{Escape}")
        await until(() => expect(kept.checkVisibility()).toBe(false))
        expect(ran).toEqual(expect.arrayContaining(["opacity", "translate"]))
        expect(popup()).toBe(kept)
        ran.length = 0
      }
    } finally {
      document.removeEventListener("transitionrun", onRun)
    }
  })

  const hidden = { right: "32px", left: "-32px", top: "0px -32px", bottom: "0px 32px" } as const
  for (const side of ["right", "left", "top", "bottom"] as const) {
    it(`slides and fades in from and out to the ${side}`, async () => {
      mounted = await mount(Profile, props(side), { motion: true })
      const layers = ["backdrop", "popup"] as const

      // What each layer looks like as it enters the document, before it is painted.
      const first = new Map<string, { starting: boolean; open: boolean; opacity: string; translate: string }>()
      const observer = new MutationObserver(() => {
        for (const name of layers) {
          const element = slot(name)
          if (element === null || first.has(name)) continue
          const style = getComputedStyle(element)
          first.set(name, {
            starting: element.hasAttribute("data-starting-style"),
            open: element.hasAttribute("data-open"),
            opacity: style.opacity,
            translate: style.translate
          })
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
      const ran: Array<string> = []
      const onRun = (event: TransitionEvent) => {
        const name = (event.target as Element).getAttribute("data-slot")
        if (name === "sheet-popup" || name === "sheet-backdrop") ran.push(`${name} ${event.propertyName}`)
      }
      document.addEventListener("transitionrun", onRun)
      try {
        await userEvent.click(trigger())
        await until(() => expect(first.size).toBe(2))
        expect(first.get("popup")).toEqual({ starting: true, open: true, opacity: "0", translate: hidden[side] })
        expect(first.get("backdrop")).toMatchObject({ starting: true, open: true, opacity: "0" })

        await until(() => {
          for (const name of layers) {
            expect(slot(name)!.hasAttribute("data-starting-style")).toBe(false)
            expect(getComputedStyle(slot(name)!).opacity).toBe("1")
          }
          expect(getComputedStyle(popup()!).translate).toBe("none")
        })
        const expected = ["sheet-backdrop opacity", "sheet-popup opacity", "sheet-popup translate"]
        expect(ran).toEqual(expect.arrayContaining(expected))

        ran.length = 0
        // Record the closing layers as the change lands: an exit is over in 200ms.
        const ending = new Map<string, boolean>()
        const closing = new MutationObserver(() => {
          for (const name of layers) {
            const element = slot(name)
            if (element?.hasAttribute("data-ending-style")) ending.set(name, element.hasAttribute("data-closed"))
          }
        })
        closing.observe(document.body, { attributes: true, subtree: true })
        await userEvent.keyboard("{Escape}")
        await closed()
        closing.disconnect()
        expect(Object.fromEntries(ending)).toEqual({ backdrop: true, popup: true })
        expect(ran).toEqual(expect.arrayContaining(expected))
        expect(slot("backdrop")).toBeNull()
      } finally {
        observer.disconnect()
        document.removeEventListener("transitionrun", onRun)
      }
    })
  }
})
