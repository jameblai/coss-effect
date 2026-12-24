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
import { AlertDialog, Dialog, DialogTrigger as KitDialogTrigger } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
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

// Text styles around a trigger, which a popup drawn beside it would inherit.
const styledAncestor =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

/** The fonts of the page, as an application sets them. */
const setFonts = () => {
  document.documentElement.style.setProperty("--font-sans", "Arial, sans-serif")
  document.documentElement.style.setProperty("--font-mono", "Courier, monospace")
}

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
          element: KitDialogTrigger(h, { props: { open: isOpen, popupId: "delete" } }),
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
      )
  })
}

describe("alert-dialog", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    document.documentElement.removeAttribute("style")
    await page.viewport(1280, 800)
  })

  it("closed", async () => {
    const result = await parity(deleteAccount({ open: false }))
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const [screen, width, height] of [["desktop", 1280, 800], ["mobile", 400, 800]] as const) {
    for (const footer of [undefined, "bare"] as const) {
      for (const bottomStickOnMobile of [undefined, false] as const) {
        const placed = bottomStickOnMobile === false ? "not stuck to the bottom" : "as is"
        it(`delete account, ${footer ?? "default"} footer, ${placed}, ${screen}`, async () => {
          await page.viewport(width, height)
          const result = await parity(deleteAccount({
            ...(footer === undefined ? {} : { footer }),
            ...(bottomStickOnMobile === undefined ? {} : { bottomStickOnMobile })
          }))
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
        })
      }
    }
  }

  it("delete account, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity(deleteAccount({}))
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in text styled another way", async () => {
    setFonts()
    const result = await parity({
      reference: (
        <CossAlertDialog open>
          <div className={styledAncestor}>
            <CossAlertDialogTrigger render={<CossButton variant="outline" />}>Open</CossAlertDialogTrigger>
          </div>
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
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        })
    })
    expect(result.pixels).toEqual([])
    // Neither side shows anything: the kit hides the portal around the layers, and makes them inert.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > alert-dialog-backdrop: display "none" is "block"",
        "div[2] > alert-dialog-backdrop: pointer-events "auto" is "none"",
        "div[2] > alert-dialog-viewport: display "none" is "grid"",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: display "none" is "flex"",
        "div[2] > alert-dialog-viewport > alert-dialog-popup: interactivity "auto" is "inert"",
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
          })
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a trigger outside the alert dialog it opens, closed", async () => {
    const result = await detachedTrigger(false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a trigger outside the alert dialog it opens, open", async () => {
    const result = await detachedTrigger(true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the overlay and content aliases are the backdrop and the popup", () => {
    expect(CossAlertDialogOverlay).toBe(CossAlertDialogBackdrop)
    expect(AlertDialogOverlay).toBe(AlertDialogBackdrop)
    expect(AlertDialogContent).toBe(AlertDialogPopup)
  })
})
