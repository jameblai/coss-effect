import { Button } from "#ui/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const ProfileMessage = UiSchema.TaggedEnum({
  RequestedOpenProfile: {},
  RequestedCloseProfile: {},
  ClickedSave: {}
})

const Profile = Html.component({
  name: "Profile",
  props: Schema.Struct({
    tall: Schema.optional(Schema.Boolean),
    keepMounted: Schema.optional(Schema.Boolean),
    bottomStickOnMobile: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ open: Schema.Boolean, saves: Schema.Number }),
  message: ProfileMessage
}).make({
  init: () => ({ open: false, saves: 0 }),
  update: {
    RequestedOpenProfile: ($) => $.evolve({ open: true }),
    RequestedCloseProfile: ($) => $.evolve({ open: false }),
    ClickedSave: ($) => $.evolve({ open: false, saves: $.model.saves + 1 })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open, keepMounted: h.props.keepMounted },
      onEmit: {
        RequestedOpen: () => ProfileMessage.RequestedOpenProfile(),
        RequestedClose: () => ProfileMessage.RequestedCloseProfile(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
          h.output.children(String(model.saves)),
          DialogPopup(h, dialog, { bottomStickOnMobile: h.props.bottomStickOnMobile })?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Edit profile"),
              DialogDescription(h, dialog).children("Make changes to your profile here.")
            ),
            DialogPanel(h, { children: [h.div.class(h.props.tall === true ? "h-[2000px]" : "h-40").children("Body")] }),
            DialogFooter(h).children(
              Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
              Button(h, { onPress: ProfileMessage.ClickedSave() }).attr("data-test", "save").children("Save")
            )
          )
        )
    })
})

const MemberMessage = UiSchema.TaggedEnum({
  RequestedOpenMember: {},
  RequestedCloseMember: {},
  RequestedOpenDetails: {},
  RequestedCloseDetails: {}
})

/** p-dialog-3: a dialog opened from another one's footer. */
const Member = Html.component({
  name: "Member",
  model: Schema.Struct({ member: Schema.Boolean, details: Schema.Boolean }),
  message: MemberMessage
}).make({
  init: () => ({ member: false, details: false }),
  update: {
    RequestedOpenMember: ($) => $.evolve({ member: true }),
    RequestedCloseMember: ($) => $.evolve({ member: false }),
    RequestedOpenDetails: ($) => $.evolve({ details: true }),
    RequestedCloseDetails: ($) => $.evolve({ details: false })
  },
  view: (h, model) =>
    Dialog(h, {
      key: "member",
      props: { open: model.member },
      onEmit: {
        RequestedOpen: () => MemberMessage.RequestedOpenMember(),
        RequestedClose: () => MemberMessage.RequestedCloseMember(),
        Settled: () => undefined
      },
      view: (member) =>
        h.div.children(
          DialogTrigger(h, member).attr("data-test", "open-member").children("Open parent"),
          DialogPopup(h, member, { class: "outer", showCloseButton: false })?.children(
            DialogHeader(h).children(DialogTitle(h, member).children("Manage team member")),
            DialogPanel(h, { children: ["Bora Baloglu"] }),
            // Around the footer, whose classes place the trigger as its child.
            Dialog(h, {
              key: "details",
              props: { open: model.details },
              onEmit: {
                RequestedOpen: () => MemberMessage.RequestedOpenDetails(),
                RequestedClose: () => MemberMessage.RequestedCloseDetails(),
                Settled: () => undefined
              },
              view: (details) =>
                DialogFooter(h).children(
                  DialogTrigger(h, details).attr("data-test", "open-details").children("Edit details"),
                  DialogPopup(h, details, { class: "inner", showCloseButton: false })?.children(
                    DialogHeader(h).children(DialogTitle(h, details).children("Edit details")),
                    DialogFooter(h).children(DialogClose(h, details).children("Cancel"))
                  )
                )
            })
          )
        )
    })
})

/** Waits for a condition. A loaded machine can take far longer than the transition it waits for. */
const until = <T>(check: () => T | Promise<T>): Promise<T> => vi.waitFor(check, { timeout: 8000 })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=dialog-${name}]`)
const popup = () => slot("popup")
const trigger = () => slot("trigger")!
const scroller = () => popup()!.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!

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
      view: (dialog) =>
        h.div.children(
          DialogTrigger(h, dialog, { element: h.button.id("first") }).children("First"),
          DialogTrigger(h, dialog, { class: "underline", element: h.button.id("second") }).children("Second"),
          DialogPopup(h, dialog)?.children(
            h.p.children(model.trigger),
            DialogClose(h, dialog, { class: "underline" }).children("Done")
          )
        )
    })
})

describe("dialog", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    await page.viewport(1280, 800)
  })

  const openProfile = async () => {
    await userEvent.click(trigger())
    await until(() => expect(popup()?.contains(document.activeElement)).toBe(true))
    await mounted!.settle()
  }
  const closed = () => until(() => expect(popup()).toBeNull())

  it("several triggers: it opens for the one pressed, and focus goes back there", async () => {
    mounted = await mount(Notes)
    const second = document.querySelector<HTMLElement>("#second.underline")!
    await userEvent.click(second)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=dialog-popup] p")?.textContent).toBe("second"))
    expect(second.hasAttribute("data-popup-open")).toBe(true)
    expect(document.getElementById("first")!.hasAttribute("data-popup-open")).toBe(false)
    await userEvent.click(document.querySelector("[data-slot=dialog-close].underline")!)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=dialog-popup]")).toBeNull())
    expect(document.activeElement).toBe(second)
  })

  it("closes from Cancel, the corner button, Escape and a press outside, and gives focus back to its trigger", async () => {
    mounted = await mount(Profile)
    expect(popup()).toBeNull()

    const closings: ReadonlyArray<() => Promise<void>> = [
      () => userEvent.click(slot("close")!),
      () => userEvent.click(document.querySelector("[data-slot=dialog-popup] > [aria-label=Close]")!),
      () => userEvent.keyboard("{Escape}"),
      () => userEvent.click(slot("viewport")!, { position: { x: 20, y: 20 } })
    ]
    for (const close of closings) {
      await openProfile()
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
    mounted = await mount(Profile)
    await openProfile()
    await userEvent.click(slot("title")!)
    await mounted.settle()
    expect(popup()!.hasAttribute("data-open")).toBe(true)

    await userEvent.click(document.querySelector("[data-test=save]")!)
    await closed()
    expect(document.querySelector("output")!.textContent).toBe("1")
  })

  it("scrolls a panel taller than the screen with the keyboard, between its header and its footer", async () => {
    mounted = await mount(Profile, { tall: true })
    await openProfile()
    scroller().focus()
    await userEvent.keyboard("{End}")
    await until(() => expect(scroller().scrollTop).toBeGreaterThan(0))
    expect(slot("header")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    expect(slot("footer")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight)
  })

  it("lies above the middle of a wide screen, and along the bottom of a small one unless told not to", async () => {
    mounted = await mount(Profile)
    await openProfile()
    const wide = popup()!.getBoundingClientRect()
    expect(wide.width).toBe(512)
    expect(wide.left + wide.width / 2).toBeCloseTo(innerWidth / 2, 0)
    expect(wide.top).toBeGreaterThan(16)
    expect(wide.top + wide.height / 2).toBeLessThan(innerHeight / 2)
    await mounted.unmount()

    await page.viewport(400, 800)
    mounted = await mount(Profile)
    await openProfile()
    const stuck = popup()!.getBoundingClientRect()
    expect([stuck.left, stuck.width, stuck.bottom]).toEqual([0, 400, 800])
    await mounted.unmount()

    mounted = await mount(Profile, { bottomStickOnMobile: false })
    await openProfile()
    const floating = popup()!.getBoundingClientRect()
    expect([floating.left, floating.width]).toEqual([16, 368])
    expect(floating.bottom).toBeLessThan(784)
  })

  it("shrinks and fades behind a nested dialog, and comes back as that one closes", async () => {
    mounted = await mount(Member, {}, { motion: true })
    const outer = () => document.querySelector<HTMLElement>(".outer")
    const inner = () => document.querySelector<HTMLElement>(".inner")
    const openDetails = () => document.querySelector<HTMLElement>("[data-test=open-details]")!
    const atRest = (element: HTMLElement) => until(() => expect(element.getAnimations()).toEqual([]))
    const ran: Array<string> = []
    const onRun = (event: TransitionEvent) => {
      if (event.target === outer()) ran.push(event.propertyName)
    }
    await userEvent.click(document.querySelector("[data-test=open-member]")!)
    await until(() => expect(document.activeElement).toBe(openDetails()))
    await atRest(outer()!)

    document.addEventListener("transitionrun", onRun)
    try {
      await userEvent.click(openDetails())
      await until(() => expect(getComputedStyle(outer()!)).toMatchObject({ opacity: "0", scale: "0.9" }))
      await atRest(inner()!)
      expect(getComputedStyle(inner()!)).toMatchObject({ opacity: "1", scale: "1" })
      expect(ran).toEqual(expect.arrayContaining(["opacity", "scale"]))
      expect(document.querySelectorAll("[data-slot=dialog-backdrop]").length).toBe(1)

      ran.length = 0
      await userEvent.keyboard("{Escape}")
      await until(() => expect(inner()).toBeNull())
      await until(() => expect(getComputedStyle(outer()!)).toMatchObject({ opacity: "1", scale: "1" }))
      expect(ran).toEqual(expect.arrayContaining(["opacity", "scale"]))
    } finally {
      document.removeEventListener("transitionrun", onRun)
    }
  })

  it("hides instead of leaving the document when kept mounted, and still fades in and out", async () => {
    mounted = await mount(Profile, { keepMounted: true }, { motion: true })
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
        await until(() => expect(getComputedStyle(kept)).toMatchObject({ opacity: "1", scale: "1" }))
        expect(kept.checkVisibility()).toBe(true)
        expect(ran).toEqual(expect.arrayContaining(["opacity", "scale"]))

        ran.length = 0
        await userEvent.keyboard("{Escape}")
        await until(() => expect(kept.checkVisibility()).toBe(false))
        expect(ran).toEqual(expect.arrayContaining(["opacity", "scale"]))
        expect(popup()).toBe(kept)
        ran.length = 0
      }
    } finally {
      document.removeEventListener("transitionrun", onRun)
    }
  })

  for (
    const [screen, width, hidden, property] of [
      ["wide", 1280, { scale: "0.98", translate: "none" }, "scale"],
      ["narrow", 400, { scale: "none", translate: "0px 16px" }, "translate"]
    ] as const
  ) {
    it(`fades in and out by its ${property} on a ${screen} screen`, async () => {
      await page.viewport(width, 800)
      mounted = await mount(Profile, {}, { motion: true })
      const names = ["backdrop", "popup"] as const

      // What each layer looks like as it enters the document, before it is painted.
      const first = new Map<
        string,
        { starting: boolean; open: boolean; opacity: string; scale: string; translate: string }
      >()
      const opening = new MutationObserver(() => {
        for (const name of names) {
          const element = slot(name)
          if (element === null || first.has(name)) continue
          const { opacity, scale, translate } = getComputedStyle(element)
          first.set(name, {
            starting: element.hasAttribute("data-starting-style"),
            open: element.hasAttribute("data-open"),
            opacity,
            scale,
            translate
          })
        }
      })
      opening.observe(document.body, { childList: true, subtree: true })
      const ending = new Map<string, boolean>()
      const closing = new MutationObserver(() => {
        for (const name of names) {
          const element = slot(name)
          if (element?.hasAttribute("data-ending-style")) ending.set(name, element.hasAttribute("data-closed"))
        }
      })
      const ran: Array<string> = []
      const onRun = (event: TransitionEvent) => {
        const name = (event.target as Element).getAttribute("data-slot")
        if (name === "dialog-popup" || name === "dialog-backdrop") ran.push(`${name} ${event.propertyName}`)
      }
      document.addEventListener("transitionrun", onRun)
      const expected = ["dialog-backdrop opacity", "dialog-popup opacity", `dialog-popup ${property}`]
      try {
        await userEvent.click(trigger())
        await until(() => expect(first.size).toBe(2))
        expect(first.get("popup")).toEqual({ starting: true, open: true, opacity: "0", ...hidden })
        expect(first.get("backdrop")).toMatchObject({ starting: true, open: true, opacity: "0" })

        await until(() => {
          for (const name of names) {
            expect(slot(name)!.hasAttribute("data-starting-style")).toBe(false)
            expect(getComputedStyle(slot(name)!).opacity).toBe("1")
          }
          expect(["1", "none"]).toContain(getComputedStyle(popup()!).scale)
          expect(getComputedStyle(popup()!).translate).toBe("none")
        })
        expect(ran).toEqual(expect.arrayContaining(expected))

        ran.length = 0
        closing.observe(document.body, { attributes: true, subtree: true })
        await userEvent.keyboard("{Escape}")
        await closed()
        expect(Object.fromEntries(ending)).toEqual({ backdrop: true, popup: true })
        expect(ran).toEqual(expect.arrayContaining(expected))
        expect(slot("backdrop")).toBeNull()
      } finally {
        opening.disconnect()
        closing.disconnect()
        document.removeEventListener("transitionrun", onRun)
      }
    })
  }
})
