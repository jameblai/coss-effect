import {
  AlertDialog as CossAlertDialog,
  AlertDialogBackdrop as CossAlertDialogBackdrop,
  AlertDialogClose as CossAlertDialogClose,
  AlertDialogContent as CossAlertDialogContent,
  AlertDialogCreateHandle as CossAlertDialogCreateHandle,
  AlertDialogDescription as CossAlertDialogDescription,
  AlertDialogFooter as CossAlertDialogFooter,
  AlertDialogHeader as CossAlertDialogHeader,
  AlertDialogOverlay as CossAlertDialogOverlay,
  AlertDialogPopup as CossAlertDialogPopup,
  AlertDialogPortal as CossAlertDialogPortal,
  AlertDialogPrimitive as CossAlertDialogPrimitive,
  AlertDialogTitle as CossAlertDialogTitle,
  AlertDialogTrigger as CossAlertDialogTrigger,
  AlertDialogViewport as CossAlertDialogViewport
} from "@coss/ui/components/alert-dialog"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Dialog as CossDialog,
  DialogClose as CossDialogClose,
  DialogDescription as CossDialogDescription,
  DialogFooter as CossDialogFooter,
  DialogHeader as CossDialogHeader,
  DialogPanel as CossDialogPanel,
  DialogPopup as CossDialogPopup,
  DialogTitle as CossDialogTitle
} from "@coss/ui/components/dialog"
import type { Html } from "effect/ui/html"
import { AlertDialog, Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogCreateHandle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  type AlertDialogParts,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogViewport
} from "#ui/alert-dialog"
import { Button } from "#ui/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle
} from "#ui/dialog"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// Base UI moves the popup to a portal at the end of <body>. The kit shows it in the top layer, in place.
const layers = ["[data-slot=alert-dialog-backdrop]", "[data-slot=alert-dialog-viewport]"]

// The text styles a popup shown in place would take from what is around its trigger.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

const open = (h: Html.H<never>, view: (alertDialog: AlertDialogParts) => unknown) =>
  AlertDialog(h, {
    props: { open: true },
    onEmit: ignore,
    view: (alertDialog) => h.div.children(view(alertDialog) as never)
  })

interface AccountOptions {
  readonly open?: boolean
  readonly footer?: "default" | "bare"
  readonly bottomStickOnMobile?: boolean
}

// p-alert-dialog-1 and p-alert-dialog-2: confirming that an account is deleted.
const deleteAccount = ({ bottomStickOnMobile, footer, open: isOpen = true }: AccountOptions) => ({
  reference: (
    <CossAlertDialog open={isOpen}>
      <CossAlertDialogTrigger render={<CossButton variant="destructive-outline" />}>
        Delete Account
      </CossAlertDialogTrigger>
      <CossAlertDialogPopup {...(bottomStickOnMobile === undefined ? {} : { bottomStickOnMobile })}>
        <CossAlertDialogHeader>
          <CossAlertDialogTitle>Are you absolutely sure?</CossAlertDialogTitle>
          <CossAlertDialogDescription>
            This action cannot be undone. This will permanently delete your account and remove your data from our
            servers.
          </CossAlertDialogDescription>
        </CossAlertDialogHeader>
        <CossAlertDialogFooter {...(footer === undefined ? {} : { variant: footer })}>
          <CossAlertDialogClose render={<CossButton variant="ghost" />}>Cancel</CossAlertDialogClose>
          <CossAlertDialogClose render={<CossButton variant="destructive" />}>Delete Account</CossAlertDialogClose>
        </CossAlertDialogFooter>
      </CossAlertDialogPopup>
    </CossAlertDialog>
  ),
  effect: (h: Html.H<never>) =>
    AlertDialog(h, {
      props: { open: isOpen },
      onEmit: ignore,
      view: (alertDialog) =>
        h.div.children(
          Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "destructive-outline" }).children(
            "Delete Account"
          ),
          AlertDialogPopup(h, alertDialog, { bottomStickOnMobile })?.children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Are you absolutely sure?"),
              AlertDialogDescription(h, alertDialog).children(
                "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
              )
            ),
            AlertDialogFooter(h, { variant: footer }).children(
              Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Cancel"),
              Button(h, { element: AlertDialogClose(h, alertDialog), variant: "destructive" }).children(
                "Delete Account"
              )
            )
          )
        )
    })
})

/** A trigger drawn outside the alert dialog it opens. */
const detachedTrigger = (isOpen: boolean) => {
  const handle = CossAlertDialogCreateHandle()
  return parity({
    reference: (
      <>
        <CossAlertDialogTrigger handle={handle} id="delete-trigger" render={<CossButton variant="outline" />}>
          Delete
        </CossAlertDialogTrigger>
        <CossAlertDialog handle={handle} open={isOpen} triggerId="delete-trigger">
          <CossAlertDialogPopup>
            <CossAlertDialogTitle>Title</CossAlertDialogTitle>
          </CossAlertDialogPopup>
        </CossAlertDialog>
      </>
    ),
    effect: (h) =>
      h.div.children(
        Button(h, {
          element: AlertDialogTrigger(
            h,
            // The message type is `never`: there is no message to send.
            AlertDialogCreateHandle(h, { id: "delete", open: isOpen, onPress: undefined as never })
          ),
          variant: "outline"
        }).attr("id", "delete-trigger").children("Delete"),
        AlertDialog(h, {
          props: { id: "delete", open: isOpen, triggerId: "delete-trigger" },
          onEmit: ignore,
          view: (alertDialog) =>
            h.div.children(
              AlertDialogPopup(h, alertDialog)?.children(AlertDialogTitle(h, alertDialog).children("Title"))
            )
        })
      ),
    scope: ["[data-slot=alert-dialog-trigger]"]
  })
}

describe("alert-dialog", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed", async () => {
    const result = await parity({
      ...deleteAccount({ open: false }),
      // An Effect view returns one node, so the trigger and the popup share a wrapper.
      unwrap: { effect: ["#root > div"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
      ]
    `)
  })

  for (const [screen, width, height] of [["desktop", 1280, 800], ["mobile", 400, 800]] as const) {
    for (const footer of [undefined, "bare"] as const) {
      for (const bottomStickOnMobile of [undefined, false] as const) {
        const placed = bottomStickOnMobile === false ? "not stuck to the bottom" : "as is"
        it(`delete account, ${footer ?? "default"} footer, ${placed}, ${screen}`, async () => {
          await page.viewport(width, height)
          const result = await parity({
            ...deleteAccount({
              ...(footer === undefined ? {} : { footer }),
              ...(bottomStickOnMobile === undefined ? {} : { bottomStickOnMobile })
            }),
            scope: ["[data-slot=alert-dialog-trigger]", ...layers]
          })
          expect(result.design).toEqual([])
          expect(result.rendered).toEqual([])
          expect(result.deviations).toMatchInlineSnapshot(`
            [
              "alert-dialog-trigger: aria-hidden (absent) is "true"",
              "div[2] > alert-dialog-backdrop: aria-hidden "true" is (absent)",
              "div[2] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
            ]
          `)
        })
      }
    }
  }

  it("delete account, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      ...deleteAccount({}),
      scope: ["[data-slot=alert-dialog-trigger]", ...layers]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "alert-dialog-trigger: aria-hidden (absent) is "true"",
        "div[2] > alert-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("every part with a class of its own, and an unstyled close button", async () => {
    const result = await parity({
      reference: (
        <CossAlertDialog open>
          <CossAlertDialogContent className="max-w-sm bg-card">
            <CossAlertDialogHeader className="gap-4 p-4">
              <CossAlertDialogTitle className="text-lg" render={<h3 />}>Title</CossAlertDialogTitle>
              <CossAlertDialogDescription className="text-xs">Description</CossAlertDialogDescription>
            </CossAlertDialogHeader>
            <CossAlertDialogFooter className="gap-4 px-4">
              <CossAlertDialogClose>Plain close</CossAlertDialogClose>
            </CossAlertDialogFooter>
          </CossAlertDialogContent>
        </CossAlertDialog>
      ),
      effect: (h) =>
        open(h, (alertDialog) =>
          AlertDialogContent(h, alertDialog, { class: "max-w-sm bg-card" })?.children(
            AlertDialogHeader(h, { class: "gap-4 p-4" }).children(
              AlertDialogTitle(h, alertDialog, { class: "text-lg", element: h.h3 }).children("Title"),
              AlertDialogDescription(h, alertDialog, { class: "text-xs" }).children("Description")
            ),
            AlertDialogFooter(h, { class: "gap-4 px-4" }).children(
              AlertDialogClose(h, alertDialog).children("Plain close")
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("inside an ancestor with text styles of its own", async () => {
    const result = await parity({
      reference: (
        <CossAlertDialog open>
          <CossAlertDialogTrigger render={<CossButton variant="outline" />}>Open</CossAlertDialogTrigger>
          <CossAlertDialogPopup>
            <CossAlertDialogHeader>
              <CossAlertDialogTitle>Edit profile</CossAlertDialogTitle>
              <CossAlertDialogDescription>
                Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.
              </CossAlertDialogDescription>
            </CossAlertDialogHeader>
            <CossAlertDialogFooter>
              Not saved
              <CossAlertDialogClose render={<CossButton variant="ghost" />}>Cancel</CossAlertDialogClose>
            </CossAlertDialogFooter>
          </CossAlertDialogPopup>
        </CossAlertDialog>
      ),
      effect: (h) =>
        AlertDialog(h, {
          props: { open: true },
          onEmit: ignore,
          view: (alertDialog) =>
              h.div.class(styledAncestor).children(
                Button(h, { element: AlertDialogTrigger(h, alertDialog), variant: "outline" }).children("Open"),
                AlertDialogPopup(h, alertDialog)?.children(
                  AlertDialogHeader(h).children(
                    AlertDialogTitle(h, alertDialog).children("Edit profile"),
                    AlertDialogDescription(h, alertDialog).children("Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.")
                  ),
                  AlertDialogFooter(h).children(
                    "Not saved",
                    Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children("Cancel")
                  )
                )
              )
        }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("the layers composed by hand", async () => {
    const result = await parity({
      reference: (
        <CossAlertDialog open>
          <CossAlertDialogPortal>
            <CossAlertDialogBackdrop className="bg-black/64" />
            <CossAlertDialogViewport className="p-2">
              <CossAlertDialogPrimitive.Popup>
                <CossAlertDialogTitle>Title</CossAlertDialogTitle>
              </CossAlertDialogPrimitive.Popup>
            </CossAlertDialogViewport>
          </CossAlertDialogPortal>
        </CossAlertDialog>
      ),
      effect: (h) =>
        open(h, (alertDialog) =>
          AlertDialogPortal(h, alertDialog)?.children(
            AlertDialogBackdrop(h, alertDialog, { class: "bg-black/64" }),
            AlertDialogViewport(h, alertDialog, { class: "p-2" }).children(
              alertDialog.popup(h.div).children(AlertDialogTitle(h, alertDialog).children("Title"))
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > alert-dialog-viewport > div: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("closed but kept in the document", async () => {
    const result = await parity({
      reference: (
        <CossAlertDialog open={false}>
          <CossAlertDialogPopup portalProps={{ keepMounted: true }}>
            <CossAlertDialogTitle>Title</CossAlertDialogTitle>
          </CossAlertDialogPopup>
        </CossAlertDialog>
      ),
      effect: (h) =>
        AlertDialog(h, {
          props: { open: false, keepMounted: true },
          onEmit: ignore,
          view: (alertDialog) =>
            h.div.children(AlertDialogPopup(h, alertDialog)?.children(AlertDialogTitle(h, alertDialog).children("Title")))
        }),
      scope: layers
    })
    expect(result.design).toEqual([])
    // Neither side shows anything. The kit also makes a closed popup inert and its backdrop deaf to presses.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: pointer-events "auto" is "none"",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: style pointer-events (absent) is "none"",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: inert (absent) is """,
      ]
    `)
  })

  // p-dialog-4: the dialog behind shrinks and fades by `--nested-dialogs`.
  for (const [screen, width, height] of [["desktop", 1280, 800], ["mobile", 400, 800]] as const) {
    it(`close confirmation over a dialog, ${screen}`, async () => {
      await page.viewport(width, height)
      const result = await parity({
        reference: (
          <CossDialog open>
            <CossDialogPopup showCloseButton={false}>
              <CossDialogHeader>
                <CossDialogTitle>New message</CossDialogTitle>
                <CossDialogDescription>Type something and try closing.</CossDialogDescription>
              </CossDialogHeader>
              <CossDialogPanel>Message</CossDialogPanel>
              <CossDialogFooter>
                <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
                <CossButton>Send</CossButton>
              </CossDialogFooter>
            </CossDialogPopup>
            <CossAlertDialog open>
              <CossAlertDialogPopup>
                <CossAlertDialogHeader>
                  <CossAlertDialogTitle>Discard changes?</CossAlertDialogTitle>
                  <CossAlertDialogDescription>Your message will be lost.</CossAlertDialogDescription>
                </CossAlertDialogHeader>
                <CossAlertDialogFooter>
                  <CossAlertDialogClose render={<CossButton variant="ghost" />}>Go back</CossAlertDialogClose>
                  <CossButton>Discard</CossButton>
                </CossAlertDialogFooter>
              </CossAlertDialogPopup>
            </CossAlertDialog>
          </CossDialog>
        ),
        effect: (h) =>
          Dialog(h, {
            key: "compose",
            props: { open: true },
            onEmit: ignore,
            view: (dialog) =>
              h.div.children(
                DialogPopup(h, dialog, { showCloseButton: false })?.children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children("New message"),
                    DialogDescription(h, dialog).children("Type something and try closing.")
                  ),
                  DialogPanel(h, { children: ["Message"] }),
                  DialogFooter(h).children(
                    Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                    Button(h).children("Send")
                  )
                ),
                AlertDialog(h, {
                  key: "confirm",
                  props: { open: true },
                  onEmit: ignore,
                  view: (alertDialog) =>
                    h.div.children(
                      AlertDialogPopup(h, alertDialog)?.children(
                        AlertDialogHeader(h).children(
                          AlertDialogTitle(h, alertDialog).children("Discard changes?"),
                          AlertDialogDescription(h, alertDialog).children("Your message will be lost.")
                        ),
                        AlertDialogFooter(h).children(
                          Button(h, { element: AlertDialogClose(h, alertDialog), variant: "ghost" }).children(
                            "Go back"
                          ),
                          Button(h).children("Discard")
                        )
                      )
                    )
                })
              )
          }),
        // The nested alert dialog has no backdrop of its own on either side.
        scope: ["[data-slot=dialog-backdrop]", "[data-slot=dialog-viewport]", "[data-slot=alert-dialog-viewport]"],
        interact: (body) => {
          expect(body.querySelector("[data-slot=alert-dialog-backdrop]")).toBeNull()
        }
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
          "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
          "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[3] > alert-dialog-viewport > alert-dialog-popup: aria-modal (absent) is "true"",
        ]
      `)
    })
  }

  it("a trigger outside the alert dialog it opens, closed", async () => {
    const result = await detachedTrigger(false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "alert-dialog-trigger: data-dialog-trigger (absent) is "delete"",
      ]
    `)
  })

  it("a trigger outside the alert dialog it opens, open", async () => {
    const result = await detachedTrigger(true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "alert-dialog-trigger: aria-hidden (absent) is "true"",
        "alert-dialog-trigger: data-dialog-trigger (absent) is "delete"",
      ]
    `)
  })

  it("the overlay and content aliases are the backdrop and the popup", () => {
    expect(CossAlertDialogOverlay).toBe(CossAlertDialogBackdrop)
    expect(AlertDialogOverlay).toBe(AlertDialogBackdrop)
    expect(AlertDialogContent).toBe(AlertDialogPopup)
  })
})
