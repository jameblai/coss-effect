import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import {
  DialogBackdrop,
  DialogClose,
  DialogCreateHandle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DialogViewport
} from "#ui/dialog"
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
    withoutControls: Schema.optional(Schema.Boolean),
    layersByHand: Schema.optional(Schema.Boolean),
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
  view: (h, model) => {
    const withControls = h.props.withoutControls !== true
    return Dialog(h, {
      props: { open: model.open, keepMounted: h.props.keepMounted },
      onEmit: {
        RequestedOpen: () => ProfileMessage.RequestedOpenProfile(),
        RequestedClose: () => ProfileMessage.RequestedCloseProfile(),
        Settled: () => undefined
      },
      view: (dialog) => {
        const content = [
          DialogHeader(h).children(
            DialogTitle(h, dialog).children("Edit profile"),
            DialogDescription(h, dialog).children("Make changes to your profile here.")
          ),
          DialogPanel(h, { children: [h.div.class(h.props.tall === true ? "h-[2000px]" : "h-40").children("Body")] }),
          withControls && DialogFooter(h).children(
            Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
            Button(h, { onPress: ProfileMessage.ClickedSave() }).attr("data-test", "save").children("Save")
          )
        ]
        return h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
          h.output.children(String(model.saves)),
          h.props.layersByHand === true
            ? DialogPortal(h, dialog)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog).children(
                dialog.popup(
                  h.div.class("row-start-2 flex max-h-full min-h-0 flex-col").attr("data-slot", "dialog-popup")
                ).children(content)
              )
            )
            : DialogPopup(h, dialog, {
              bottomStickOnMobile: h.props.bottomStickOnMobile,
              showCloseButton: withControls
            })?.children(content)
        )
      }
    })
  }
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
            DialogFooter(h).children(
              DialogTrigger(
                h,
                DialogCreateHandle(h, {
                  id: "details",
                  open: model.details,
                  onPress: MemberMessage.RequestedOpenDetails()
                })
              ).attr("data-test", "open-details").children("Edit details")
            )
          ),
          Dialog(h, {
            key: "details",
            props: { id: "details", open: model.details },
            onEmit: {
              RequestedOpen: () => MemberMessage.RequestedOpenDetails(),
              RequestedClose: () => MemberMessage.RequestedCloseDetails(),
              Settled: () => undefined
            },
            view: (details) =>
              h.div.children(
                DialogPopup(h, details, { class: "inner", showCloseButton: false })?.children(
                  DialogHeader(h).children(DialogTitle(h, details).children("Edit details")),
                  DialogFooter(h).children(DialogClose(h, details).children("Cancel"))
                )
              )
          })
        )
    })
})

/** Waits for a condition. A loaded machine can take far longer than the transition it waits for. */
const until = <T>(check: () => T | Promise<T>): Promise<T> => vi.waitFor(check, { timeout: 8000 })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=dialog-${name}]`)
const popup = () => slot("popup")
const trigger = () => slot("trigger")!
const scroller = () => popup()!.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!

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

  it("opens with Enter and keeps Tab inside", async () => {
    mounted = await mount(Profile)
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    await until(() => expect(document.activeElement).toBe(slot("close")))
    for (let index = 0; index < 4; index++) {
      await userEvent.keyboard("{Tab}")
      await until(() => expect(popup()!.contains(document.activeElement)).toBe(true))
    }
  })

  it.each([
    ["in a DialogPopup", false],
    ["in layers composed by hand", true]
  ])("focuses the first control, not the panel, when the panel overflows, %s", async (_name, layersByHand) => {
    mounted = await mount(Profile, { layersByHand, tall: true })
    for (const open of [() => userEvent.keyboard("{Enter}"), () => userEvent.click(trigger())]) {
      trigger().focus()
      await open()
      await until(() => expect(document.activeElement).toBe(slot("close")))
      await mounted.settle()
      expect(document.activeElement).toBe(slot("close"))
      await until(() => expect(scroller().getAttribute("tabindex")).toBe("0"))
      // Enter presses Cancel, which has the focus.
      await userEvent.keyboard("{Enter}")
      await closed()
      await until(() => expect(document.activeElement).toBe(trigger()))
    }
  })

  it("draws the focus ring on the first control when opened with the keyboard", async () => {
    mounted = await mount(Profile, { tall: true })
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    await until(() => expect(slot("close")!.matches(":focus-visible")).toBe(true))
    expect(getComputedStyle(scroller()).boxShadow).toBe("none")
  })

  it("leaves the overflowing panel a Tab stop that the keyboard scrolls", async () => {
    mounted = await mount(Profile, { tall: true })
    await openProfile()
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}")
    await until(() => expect(document.activeElement).toBe(scroller()))
    await userEvent.keyboard("{End}")
    await until(() => expect(scroller().scrollTop).toBeGreaterThan(0))
    expect(slot("header")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    expect(slot("footer")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight)
  })

  it("focuses the popup when the overflowing panel is the only Tab stop", async () => {
    mounted = await mount(Profile, { tall: true, withoutControls: true })
    await userEvent.click(trigger())
    await until(() => expect(document.activeElement).toBe(popup()))
    await until(() => expect(scroller().getAttribute("tabindex")).toBe("0"))
    await userEvent.keyboard("{Tab}")
    await until(() => expect(document.activeElement).toBe(scroller()))
  })

  // It knows that its panel overflows when it opens again, which makes the panel its first Tab stop.
  it("kept mounted, focuses the first control the first time and the overflowing panel after", async () => {
    mounted = await mount(Profile, { keepMounted: true, tall: true })
    for (const focused of [() => slot("close"), scroller, scroller]) {
      trigger().focus()
      await userEvent.keyboard("{Enter}")
      await until(() => expect(document.activeElement).toBe(focused()))
      await mounted.settle()
      expect(document.activeElement).toBe(focused())
      await userEvent.keyboard("{Escape}")
      await until(() => expect(popup()!.checkVisibility()).toBe(false))
      await until(() => expect(document.activeElement).toBe(trigger()))
    }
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

  it("shrinks behind a nested dialog, and only the nested one hears Escape and a press outside", async () => {
    mounted = await mount(Member)
    const outer = () => document.querySelector<HTMLElement>(".outer")
    const inner = () => document.querySelector<HTMLElement>(".inner")
    const openDetails = () => document.querySelector<HTMLElement>("[data-test=open-details]")!
    await userEvent.click(document.querySelector("[data-test=open-member]")!)
    await until(() => expect(document.activeElement).toBe(openDetails()))

    const closings = [
      () => userEvent.keyboard("{Escape}"),
      () => userEvent.click(inner()!.parentElement!, { position: { x: 20, y: 20 } })
    ]
    for (const close of closings) {
      await userEvent.click(openDetails())
      await until(() => expect(inner()?.contains(document.activeElement)).toBe(true))
      await until(() => expect(getComputedStyle(outer()!).scale).toBe("0.9"))
      expect(getComputedStyle(outer()!).opacity).toBe("0")
      expect(outer()!.style.getPropertyValue("--nested-dialogs")).toBe("1")
      expect(outer()!.contains(inner())).toBe(false)
      expect(document.querySelectorAll("[data-slot=dialog-backdrop]").length).toBe(1)

      await close()
      await until(() => expect(inner()).toBeNull())
      expect(outer()).not.toBeNull()
      await until(() => expect(getComputedStyle(outer()!)).toMatchObject({ opacity: "1", scale: "1" }))
      await until(() => expect(document.activeElement).toBe(openDetails()))
    }

    await userEvent.keyboard("{Escape}")
    await until(() => expect(outer()).toBeNull())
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
