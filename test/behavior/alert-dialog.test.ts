import {
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger
} from "#ui/alert-dialog"
import { Button } from "#ui/button"
import {
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { Textarea } from "#ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog, Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const AccountMessage = UiSchema.TaggedEnum({
  RequestedOpenDeleteDialog: {},
  RequestedCloseDeleteDialog: {},
  ConfirmedDelete: {}
})

const Account = Html.component({
  name: "Account",
  model: Schema.Struct({ open: Schema.Boolean, deleted: Schema.Boolean }),
  message: AccountMessage
}).make({
  init: () => ({ open: false, deleted: false }),
  update: {
    RequestedOpenDeleteDialog: ($) => $.evolve({ open: true }),
    RequestedCloseDeleteDialog: ($) => $.evolve({ open: false }),
    ConfirmedDelete: ($) => $.evolve({ open: false, deleted: true })
  },
  view: (h, model) =>
    AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => AccountMessage.RequestedOpenDeleteDialog(),
        RequestedClose: () => AccountMessage.RequestedCloseDeleteDialog(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div.children(
          Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "destructive-outline" }).children(
            "Delete Account"
          ),
          h.output.children(model.deleted ? "deleted" : "kept"),
          AlertDialogPopup(h, alertDialog)?.children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Are you absolutely sure?"),
              AlertDialogDescription(h, alertDialog).children("This action cannot be undone.")
            ),
            AlertDialogFooter(h).children(
              Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Cancel"),
              Button(h, { variant: "destructive", onPress: AccountMessage.ConfirmedDelete() })
                .attr("data-test", "delete")
                .children("Delete Account")
            )
          )
        )
    })
})

const ComposeMessage = UiSchema.TaggedEnum({
  RequestedOpenCompose: {},
  RequestedCloseCompose: {},
  RequestedCloseConfirm: {},
  UpdatedMessage: { value: Schema.String },
  ClickedDiscard: {}
})

/** p-dialog-4: closing a dialog that holds a message asks first. */
const Compose = Html.component({
  name: "Compose",
  model: Schema.Struct({ composing: Schema.Boolean, confirming: Schema.Boolean, value: Schema.String }),
  message: ComposeMessage
}).make({
  init: () => ({ composing: false, confirming: false, value: "" }),
  update: {
    RequestedOpenCompose: ($) => $.evolve({ composing: true }),
    RequestedCloseCompose: ($) =>
      $.model.value === "" ? $.evolve({ composing: false }) : $.evolve({ confirming: true }),
    RequestedCloseConfirm: ($) => $.evolve({ confirming: false }),
    UpdatedMessage: ($, { value }) => $.evolve({ value }),
    ClickedDiscard: ($) => $.evolve({ composing: false, confirming: false, value: "" })
  },
  view: (h, model) =>
    Dialog(h, {
      key: "compose",
      props: { open: model.composing },
      onEmit: {
        RequestedOpen: () => ComposeMessage.RequestedOpenCompose(),
        RequestedClose: () => ComposeMessage.RequestedCloseCompose(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Compose"),
          DialogPopup(h, dialog, { showCloseButton: false })?.children(
            DialogHeader(h).children(DialogTitle(h, dialog).children("New message")),
            DialogPanel(h, {
              children: [
                Textarea(h, {
                  props: { value: model.value },
                  onUpdate: ({ value }) => ComposeMessage.UpdatedMessage({ value })
                }).attr("aria-label", "Message")
              ]
            }),
            DialogFooter(h).children(
              Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel")
            )
          ),
          AlertDialog(h, {
            key: "confirm",
            props: { open: model.confirming },
            onEmit: {
              RequestedOpen: () => undefined,
              RequestedClose: () => ComposeMessage.RequestedCloseConfirm(),
              Settled: () => undefined
            },
            view: (alertDialog) =>
              h.div.children(
                AlertDialogPopup(h, alertDialog)?.children(
                  AlertDialogHeader(h).children(AlertDialogTitle(h, alertDialog).children("Discard changes?")),
                  AlertDialogFooter(h).children(
                    Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Go back"),
                    Button(h, { onPress: ComposeMessage.ClickedDiscard() })
                      .attr("data-test", "discard")
                      .children("Discard")
                  )
                )
              )
          })
        )
    })
})

/** Waits for a condition. A loaded machine can take far longer than the transition it waits for. */
const until = <T>(check: () => T | Promise<T>): Promise<T> => vi.waitFor(check, { timeout: 8000 })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=alert-dialog-${name}]`)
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
    AlertDialog(h, {
      props: { open: model.open, triggerId: model.trigger },
      onEmit: {
        RequestedOpen: ({ triggerId }) => NotesMessage.RequestedOpenNote({ trigger: triggerId }),
        RequestedClose: () => NotesMessage.RequestedCloseNote(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div.children(
          AlertDialogTrigger(h, alertDialog, { element: h.button.id("first") }).children("First"),
          AlertDialogTrigger(h, alertDialog, { class: "underline", element: h.button.id("second") }).children("Second"),
          AlertDialogPopup(h, alertDialog)?.children(
            h.p.children(model.trigger),
            AlertDialogClose(h, alertDialog, { class: "underline" }).children("Done")
          )
        )
    })
})

describe("alert-dialog", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    await page.viewport(1280, 800)
  })

  const openAccount = async () => {
    await userEvent.click(trigger())
    await until(() => expect(document.activeElement).toBe(slot("close")))
    await mounted!.settle()
  }
  const closed = () => until(() => expect(popup()).toBeNull())

  it("several triggers: it opens for the one pressed, and focus goes back there", async () => {
    mounted = await mount(Notes)
    const second = document.querySelector<HTMLElement>("#second.underline")!
    await userEvent.click(second)
    await vi.waitFor(() =>
      expect(document.querySelector("[data-slot=alert-dialog-popup] p")?.textContent).toBe("second")
    )
    expect(second.hasAttribute("data-popup-open")).toBe(true)
    expect(document.getElementById("first")!.hasAttribute("data-popup-open")).toBe(false)
    await userEvent.click(document.querySelector("[data-slot=alert-dialog-close].underline")!)
    await vi.waitFor(() => expect(document.querySelector("[data-slot=alert-dialog-popup]")).toBeNull())
    expect(document.activeElement).toBe(second)
  })

  it("closes from Cancel and Escape, and gives focus back to its trigger", async () => {
    mounted = await mount(Account)
    expect(popup()).toBeNull()

    for (const close of [() => userEvent.click(slot("close")!), () => userEvent.keyboard("{Escape}")]) {
      await openAccount()
      expect(popup()!.getAttribute("role")).toBe("alertdialog")
      expect(popup()!.getAttribute("aria-labelledby")).toBe(slot("title")!.id)
      expect(popup()!.getAttribute("aria-describedby")).toBe(slot("description")!.id)
      const box = popup()!.getBoundingClientRect()
      expect(box.width).toBe(512)
      expect(box.left + box.width / 2).toBeCloseTo(innerWidth / 2, 0)
      await close()
      await closed()
      await until(() => expect(document.activeElement).toBe(trigger()))
    }
    expect(document.querySelector("output")!.textContent).toBe("kept")
  })

  it("stays open on a press outside, and closes from its answer", async () => {
    mounted = await mount(Account)
    await openAccount()
    await userEvent.click(slot("viewport")!, { position: { x: 20, y: 20 } })
    await mounted.settle()
    expect(popup()!.hasAttribute("data-open")).toBe(true)

    await userEvent.click(document.querySelector("[data-test=delete]")!)
    await closed()
    expect(document.querySelector("output")!.textContent).toBe("deleted")
  })

  it("asks before closing a dialog, which shrinks behind it", async () => {
    mounted = await mount(Compose)
    const dialog = () => document.querySelector<HTMLElement>("[data-slot=dialog-popup]")
    await userEvent.click(document.querySelector("[data-slot=dialog-trigger]")!)
    await until(() => expect(document.activeElement).toBe(document.querySelector("[aria-label=Message]")))
    await userEvent.keyboard("Hello")
    expect(getComputedStyle(dialog()!).scale).toBe("1")

    await userEvent.keyboard("{Escape}")
    await until(() => expect(popup()?.contains(document.activeElement)).toBe(true))
    await until(() => expect(dialog()!.hasAttribute("data-nested-dialog-open")).toBe(true))
    expect(getComputedStyle(dialog()!).scale).toBe("0.9")
    expect(getComputedStyle(dialog()!).opacity).toBe("0")
    expect(slot("backdrop")).toBeNull()

    // Only the alert dialog hears Escape.
    await userEvent.keyboard("{Escape}")
    await closed()
    expect(dialog()).not.toBeNull()
    await until(() => expect(getComputedStyle(dialog()!).scale).toBe("1"))
    await until(() => expect(dialog()!.contains(document.activeElement)).toBe(true))
    expect(document.querySelector<HTMLTextAreaElement>("[aria-label=Message]")!.value).toBe("Hello")

    await userEvent.keyboard("{Escape}")
    await until(() => expect(popup()?.contains(document.activeElement)).toBe(true))
    await userEvent.click(document.querySelector("[data-test=discard]")!)
    await closed()
    await until(() => expect(dialog()).toBeNull())
  })

  for (
    const [screen, width, hidden, property] of [
      ["wide", 1280, { scale: "0.98", translate: "none" }, "scale"],
      ["narrow", 400, { scale: "none", translate: "0px 16px" }, "translate"]
    ] as const
  ) {
    it(`fades in and out by its ${property} on a ${screen} screen`, async () => {
      await page.viewport(width, 800)
      mounted = await mount(Account, {}, { motion: true })
      const layers = ["backdrop", "popup"] as const

      // What each layer looks like as it enters the document, before it is painted.
      const first = new Map<
        string,
        { starting: boolean; open: boolean; opacity: string; scale: string; translate: string }
      >()
      const opening = new MutationObserver(() => {
        for (const name of layers) {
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
        for (const name of layers) {
          const element = slot(name)
          if (element?.hasAttribute("data-ending-style")) ending.set(name, element.hasAttribute("data-closed"))
        }
      })
      const ran: Array<string> = []
      const onRun = (event: TransitionEvent) => {
        const name = (event.target as Element).getAttribute("data-slot")
        if (name === "alert-dialog-popup" || name === "alert-dialog-backdrop") ran.push(`${name} ${event.propertyName}`)
      }
      document.addEventListener("transitionrun", onRun)
      const expected = ["alert-dialog-backdrop opacity", "alert-dialog-popup opacity", `alert-dialog-popup ${property}`]
      try {
        await userEvent.click(trigger())
        await until(() => expect(first.size).toBe(2))
        expect(first.get("popup")).toEqual({ starting: true, open: true, opacity: "0", ...hidden })
        expect(first.get("backdrop")).toMatchObject({ starting: true, open: true, opacity: "0" })

        await until(() => {
          for (const name of layers) {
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
