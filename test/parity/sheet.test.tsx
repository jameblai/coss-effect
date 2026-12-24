import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { Input as CossInput } from "@coss/ui/components/input"
import {
  Sheet as CossSheet,
  SheetBackdrop as CossSheetBackdrop,
  SheetClose as CossSheetClose,
  SheetContent as CossSheetContent,
  SheetDescription as CossSheetDescription,
  SheetFooter as CossSheetFooter,
  SheetHeader as CossSheetHeader,
  SheetOverlay as CossSheetOverlay,
  SheetPanel as CossSheetPanel,
  SheetPopup as CossSheetPopup,
  SheetPortal as CossSheetPortal,
  SheetPrimitive as CossSheetPrimitive,
  SheetTitle as CossSheetTitle,
  SheetTrigger as CossSheetTrigger,
  SheetViewport as CossSheetViewport
} from "@coss/ui/components/sheet"
import type { Html } from "effect/ui/html"
import { Dialog, Field, Form } from "effect/ui/kit"
import type { CSSProperties } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Button } from "#ui/button"
import { DialogCreateHandle } from "#ui/dialog"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import {
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPanel,
  type SheetParts,
  SheetPopup,
  SheetPortal,
  type SheetSide,
  SheetTitle,
  SheetTrigger,
  type SheetVariant,
  SheetViewport
} from "#ui/sheet"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// Base UI moves the popup to a portal at the end of <body>. The kit shows it in the top layer, in place.
const layers = ["[data-slot=sheet-backdrop]", "[data-slot=sheet-viewport]"]

// The text styles a popup shown in place would take from what is around its trigger.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
const triggerAndLayers = ["[data-slot=sheet-trigger]", ...layers]

const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur."

const open = (h: Html.H<never>, view: (sheet: SheetParts) => unknown) =>
  Dialog(h, { props: { open: true }, onEmit: ignore, view: (sheet) => h.div.children(view(sheet) as never) })

const sides: ReadonlyArray<SheetSide> = ["right", "left", "top", "bottom"]
const variants: ReadonlyArray<SheetVariant> = ["default", "inset"]
const screens = [["desktop", 1280, 800], ["mobile", 400, 800]] as const

// p-sheet-1 and p-sheet-2: the profile form, on either variant.
const profile = (variant: SheetVariant | undefined, isOpen: boolean) => ({
  reference: (
    <CossSheet open={isOpen}>
      <CossSheetTrigger render={<CossButton variant="outline" />}>Open Sheet</CossSheetTrigger>
      <CossSheetPopup {...(variant === undefined ? {} : { variant })}>
        <CossSheetHeader>
          <CossSheetTitle>Edit profile</CossSheetTitle>
          <CossSheetDescription>
            Make changes to your profile here. Click save when you&apos;re done.
          </CossSheetDescription>
        </CossSheetHeader>
        <CossForm className="contents">
          <CossSheetPanel className="grid gap-4">
            <CossField>
              <CossFieldLabel>Name</CossFieldLabel>
              <CossInput defaultValue="Margaret Welsh" type="text" />
            </CossField>
            <CossField>
              <CossFieldLabel>Username</CossFieldLabel>
              <CossInput defaultValue="@maggie.welsh" type="text" />
            </CossField>
          </CossSheetPanel>
          <CossSheetFooter>
            <CossSheetClose render={<CossButton variant="ghost" />}>Cancel</CossSheetClose>
            <CossButton type="submit">Save</CossButton>
          </CossSheetFooter>
        </CossForm>
      </CossSheetPopup>
    </CossSheet>
  ),
  effect: (h: Html.H<never>) =>
    Dialog(h, {
      props: { open: isOpen },
      onEmit: ignore,
      view: (sheet) =>
        h.div.children(
          Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open Sheet"),
          SheetPopup(h, sheet, { variant })?.children(
            SheetHeader(h).children(
              SheetTitle(h, sheet).children("Edit profile"),
              SheetDescription(h, sheet).children(
                "Make changes to your profile here. Click save when you're done."
              )
            ),
            Form(h, {
              onEmit: { Submitted: () => undefined },
              view: (form) =>
                FormRoot(h, form, { class: "contents" }).children(
                  SheetPanel(h, {
                    class: "grid gap-4",
                    children: [
                      ["Name", "Margaret Welsh"] as const,
                      ["Username", "@maggie.welsh"] as const
                    ].map(([label, value]) =>
                      Field(h, {
                        key: label,
                        props: { filled: true },
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children(label),
                            Input(h, { element: field.control(h.input) }).attrs({ type: "text", value })
                          )
                      })
                    )
                  }),
                  SheetFooter(h).children(
                    Button(h, { element: SheetClose(h, sheet), variant: "ghost" }).children("Cancel"),
                    Button(h, { type: "submit" }).children("Save")
                  )
                )
            })
          )
        )
    })
})

describe("sheet", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed", async () => {
    const result = await parity({
      ...profile(undefined, false),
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

  for (const variant of [undefined, "inset"] as const) {
    it(`edit profile, ${variant ?? "default"}`, async () => {
      const result = await parity({ ...profile(variant, true), scope: triggerAndLayers })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "sheet-trigger: aria-hidden (absent) is "true"",
          "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
          "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
          "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[1] > field-label: id "(generated)" is (absent)",
          "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
          "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[2] > field-label: id "(generated)" is (absent)",
          "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
        ]
      `)
    })
  }

  it("edit profile, inset, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({ ...profile("inset", true), scope: triggerAndLayers })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "sheet-trigger: aria-hidden (absent) is "true"",
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[1] > field-label: id "(generated)" is (absent)",
        "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
        "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[2] > field-label: id "(generated)" is (absent)",
        "div[2] > sheet-viewport > sheet-popup > form > div > scroll-area-viewport > scroll-area-content > sheet-panel > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  // p-sheet-3, on every side, with either variant, on a wide and a narrow screen.
  for (const [screen, width, height] of screens) {
    for (const variant of variants) {
      for (const side of sides) {
        it(`${side}, ${variant}, ${screen}`, async () => {
          await page.viewport(width, height)
          const result = await parity({
            reference: (
              <CossSheet open>
                <CossSheetPopup showCloseButton={false} side={side} variant={variant}>
                  <CossSheetHeader>
                    <CossSheetTitle>Title</CossSheetTitle>
                    <CossSheetDescription>Side of the screen.</CossSheetDescription>
                  </CossSheetHeader>
                  <CossSheetPanel>
                    <p>{lorem}</p>
                  </CossSheetPanel>
                  <CossSheetFooter>
                    <CossButton>Save</CossButton>
                  </CossSheetFooter>
                </CossSheetPopup>
              </CossSheet>
            ),
            effect: (h) =>
              open(h, (sheet) =>
                SheetPopup(h, sheet, { showCloseButton: false, side, variant })?.children(
                  SheetHeader(h).children(
                    SheetTitle(h, sheet).children("Title"),
                    SheetDescription(h, sheet).children("Side of the screen.")
                  ),
                  SheetPanel(h, { children: [h.p.children(lorem)] }),
                  SheetFooter(h).children(Button(h).children("Save"))
                )),
            scope: layers
          })
          expect(result.design).toEqual([])
          expect(result.rendered).toEqual([])
          expect(result.deviations).toMatchInlineSnapshot(`
            [
              "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
              "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
              "div[2] > sheet-viewport > sheet-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
            ]
          `)
        })
      }
    }
  }

  for (const scrollFade of [true, false]) {
    it(`content taller than the screen, ${scrollFade ? "faded" : "not faded"} at the edges`, async () => {
      const result = await parity({
        reference: (
          <CossSheet open>
            <CossSheetPopup side="bottom">
              <CossSheetHeader>
                <CossSheetTitle>Title</CossSheetTitle>
              </CossSheetHeader>
              <CossSheetPanel scrollFade={scrollFade}>
                <div className="h-[1200px]">Tall</div>
              </CossSheetPanel>
              <CossSheetFooter variant="bare">
                <CossButton>Save</CossButton>
              </CossSheetFooter>
            </CossSheetPopup>
          </CossSheet>
        ),
        effect: (h) =>
          open(h, (sheet) =>
            SheetPopup(h, sheet, { side: "bottom" })?.children(
              SheetHeader(h).children(SheetTitle(h, sheet).children("Title")),
              SheetPanel(h, { scrollFade, children: [h.div.class("h-[1200px]").children("Tall")] }),
              SheetFooter(h, { variant: "bare" }).children(Button(h).children("Save"))
            )),
        scope: layers
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
          "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
          "div[2] > sheet-viewport > sheet-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > sheet-viewport > sheet-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        ]
      `)
    })
  }

  it("header, bare footer and no panel, every part with a class of its own", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetContent className="max-w-xs bg-card">
            <CossSheetHeader className="gap-4 p-4">
              <CossSheetTitle className="text-lg">Title</CossSheetTitle>
              <CossSheetDescription className="text-xs">Description</CossSheetDescription>
            </CossSheetHeader>
            <CossSheetFooter className="gap-4 px-4" variant="bare">
              <CossSheetClose>Plain close</CossSheetClose>
            </CossSheetFooter>
          </CossSheetContent>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetContent(h, sheet, { class: "max-w-xs bg-card" })?.children(
            SheetHeader(h, { class: "gap-4 p-4" }).children(
              SheetTitle(h, sheet, { class: "text-lg" }).children("Title"),
              SheetDescription(h, sheet, { class: "text-xs" }).children("Description")
            ),
            SheetFooter(h, { class: "gap-4 px-4", variant: "bare" }).children(
              SheetClose(h, sheet).children("Plain close")
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("header, panel and footer drawn as other tags", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetHeader className="gap-4" render={<header className="own" />}>
              <CossSheetTitle className="text-lg" render={<h3 />}>Title</CossSheetTitle>
            </CossSheetHeader>
            <CossSheetPanel className="gap-4" render={<section className="own" />}>Body</CossSheetPanel>
            <CossSheetFooter render={<footer className="own" />}>Actions</CossSheetFooter>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet)?.children(
            SheetHeader(h, { class: "gap-4", element: h.header.class("own") }).children(
              SheetTitle(h, sheet, { class: "text-lg", element: h.h3 }).children("Title")
            ),
            SheetPanel(h, { class: "gap-4", element: h.section.class("own"), children: ["Body"] }),
            SheetFooter(h, { element: h.footer.class("own") }).children("Actions")
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > sheet-viewport > sheet-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("the close button renamed and placed elsewhere", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup closeProps={{ "aria-label": "Dismiss", className: "absolute start-2 top-2" }}>
            <CossSheetTitle>Title</CossSheetTitle>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet, { closeProps: { "aria-label": "Dismiss", class: "absolute start-2 top-2" } })
            ?.children(SheetTitle(h, sheet).children("Title"))),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("the close button with attributes of its own, disabled", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup closeProps={{ "aria-describedby": "hint", disabled: true, id: "dismiss" }}>
            <CossSheetTitle>Title</CossSheetTitle>
            <p id="hint">Save first.</p>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet, {
            closeProps: { element: h.button.attrs({ "aria-describedby": "hint", disabled: "", id: "dismiss" }) }
          })?.children(SheetTitle(h, sheet).children("Title"), h.p.attr("id", "hint").children("Save first."))),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  // How the sidebar draws itself on a small screen: its own attributes win over the popup's.
  it("the popup's data-slot, attributes and style from the caller", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup
            className="w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden"
            data-mobile="true"
            data-sidebar="sidebar"
            data-slot="sidebar"
            side="left"
            style={{ "--sidebar-width": "18rem" } as CSSProperties}
          >
            <CossSheetHeader className="sr-only">
              <CossSheetTitle>Sidebar</CossSheetTitle>
              <CossSheetDescription>Displays the mobile sidebar.</CossSheetDescription>
            </CossSheetHeader>
            <div className="flex h-full w-full flex-col">Content</div>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet, {
            class: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
            side: "left"
          })
            ?.attrs({ "data-mobile": "true", "data-sidebar": "sidebar", "data-slot": "sidebar" })
            .style({ "--sidebar-width": "18rem" })
            .children(
              SheetHeader(h, { class: "sr-only" }).children(
                SheetTitle(h, sheet).children("Sidebar"),
                SheetDescription(h, sheet).children("Displays the mobile sidebar.")
              ),
              h.div.class("flex h-full w-full flex-col").children("Content")
            )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sidebar: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("inside an ancestor with text styles of its own", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetTrigger render={<CossButton variant="outline" />}>Open</CossSheetTrigger>
          <CossSheetPopup>
            <CossSheetHeader>
              <CossSheetTitle>Edit profile</CossSheetTitle>
              <CossSheetDescription>
                Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.
              </CossSheetDescription>
            </CossSheetHeader>
            <CossSheetPanel>
              <p>Version 1.10</p>
              <CossInput aria-label="Name" defaultValue="Margaret Welsh" type="text" />
            </CossSheetPanel>
            <CossSheetFooter>
              Not saved
              <CossSheetClose render={<CossButton variant="ghost" />}>Cancel</CossSheetClose>
            </CossSheetFooter>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignore,
          view: (sheet) =>
              h.div.class(styledAncestor).children(
                Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children("Open"),
                SheetPopup(h, sheet)?.children(
                  SheetHeader(h).children(
                    SheetTitle(h, sheet).children("Edit profile"),
                    SheetDescription(h, sheet).children("Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.")
                  ),
                  SheetPanel(h, {
                    children: [
                      h.p.children("Version 1.10"),
                      Input(h, {}).attrs({ "aria-label": "Name", type: "text", value: "Margaret Welsh" })
                    ]
                  }),
                  SheetFooter(h).children(
                    "Not saved",
                    Button(h, { element: SheetClose(h, sheet), variant: "ghost" }).children("Cancel")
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
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > sheet-viewport > sheet-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > sheet-viewport > sheet-popup > div > scroll-area-viewport > scroll-area-content > sheet-panel > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a handle only fits a view of its own messages, and `element` may be undefined", () => {
    type HeaderElement = ReturnType<Html.H<"Saved">["header"]["attr"]>
    const misuse = (h: Html.H<"RequestedOpen">, other: Html.H<"Saved">, element: HeaderElement | undefined) => {
      const handle = DialogCreateHandle(h, { id: "edit", onPress: "RequestedOpen", open: false })
      SheetTrigger(h, handle).attr("id", "trigger").children("Edit")
      // @ts-expect-error a press would send the other view a message it doesn't know
      SheetTrigger(other, handle)
      SheetHeader(other, { element }).children("Edit")
      SheetFooter(other, { element, variant: "bare" }).children("Save")
    }
    expect(misuse).toBeTypeOf("function")
  })

  it("the layers composed by hand, without a side", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPortal>
            <CossSheetBackdrop className="bg-black/64" />
            <CossSheetViewport className="p-2">
              <CossSheetPrimitive.Popup>
                <CossSheetTitle>Title</CossSheetTitle>
              </CossSheetPrimitive.Popup>
            </CossSheetViewport>
          </CossSheetPortal>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPortal(h, sheet)?.children(
            SheetBackdrop(h, sheet, { class: "bg-black/64" }),
            SheetViewport(h, sheet, { class: "p-2" }).children(
              sheet.popup(h.div).children(SheetTitle(h, sheet).children("Title"))
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > div: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("closed but kept in the document", async () => {
    const result = await parity({
      reference: (
        <CossSheet open={false}>
          <CossSheetPopup portalProps={{ keepMounted: true }}>
            <CossSheetTitle>Title</CossSheetTitle>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: false, keepMounted: true },
          onEmit: ignore,
          view: (sheet) =>
            h.div.children(SheetPopup(h, sheet)?.children(SheetTitle(h, sheet).children("Title")))
        }),
      scope: layers
    })
    expect(result.design).toEqual([])
    // Neither side shows anything. The kit also makes a closed popup inert and its backdrop deaf to presses.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: pointer-events "auto" is "none"",
        "div[2] > sheet-viewport > sheet-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: style pointer-events (absent) is "none"",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > sheet-viewport > sheet-popup: inert (absent) is """,
      ]
    `)
  })

  it("a sheet opened from another one", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup className="outer">
            <CossSheetTitle>Outer</CossSheetTitle>
            <CossSheet open>
              <CossSheetPopup className="inner" side="left">
                <CossSheetTitle>Inner</CossSheetTitle>
              </CossSheetPopup>
            </CossSheet>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          h.div.class("contents").children(
            SheetPopup(h, outer, { class: "outer" })?.children(SheetTitle(h, outer).children("Outer")),
            Dialog(h, {
              key: "inner",
              props: { open: true },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(
                  SheetPopup(h, inner, { class: "inner", side: "left" })?.children(
                    SheetTitle(h, inner).children("Inner")
                  )
                )
            })
          )),
      scope: [
        "[data-slot=sheet-backdrop]",
        "[data-slot=sheet-viewport]:has(> .outer)",
        "[data-slot=sheet-viewport]:has(> .inner)"
      ]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport: aria-hidden "true" is (absent)",
        "div[2] > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > div > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("a sheet without a panel, opened from one that has one", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetPanel>Body</CossSheetPanel>
            <CossSheetFooter>
              <CossSheet open>
                <CossSheetTrigger>Details</CossSheetTrigger>
                <CossSheetPopup className="inner" side="left">
                  <CossSheetHeader>
                    <CossSheetTitle>Inner</CossSheetTitle>
                  </CossSheetHeader>
                  <CossSheetFooter variant="bare">
                    <CossButton>Save</CossButton>
                  </CossSheetFooter>
                </CossSheetPopup>
              </CossSheet>
            </CossSheetFooter>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          h.div.class("contents").children(
            SheetPopup(h, outer)?.children(
              SheetPanel(h, { children: ["Body"] }),
              SheetFooter(h).children(
                // The message type is `never`: there is no message to send.
                SheetTrigger(h, DialogCreateHandle(h, { id: "details", open: true, onPress: undefined as never }))
                  .children("Details")
              )
            ),
            Dialog(h, {
              key: "inner",
              props: { id: "details", open: true },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(
                  SheetPopup(h, inner, { class: "inner", side: "left" })?.children(
                    SheetHeader(h).children(SheetTitle(h, inner).children("Inner")),
                    SheetFooter(h, { variant: "bare" }).children(Button(h).children("Save"))
                  )
                )
            })
          )),
      scope: ["[data-slot=sheet-viewport]:has(> .inner)", "[data-slot=sheet-trigger]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > sheet-viewport > sheet-popup: aria-modal (absent) is "true"",
        "div[2] > sheet-viewport > sheet-popup > sheet-footer > sheet-trigger: data-dialog-trigger (absent) is "details"",
        "div[2] > sheet-viewport > sheet-popup > sheet-footer > sheet-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the overlay alias is the backdrop", () => {
    expect(CossSheetOverlay).toBe(CossSheetBackdrop)
    expect(SheetOverlay).toBe(SheetBackdrop)
    expect(SheetContent).toBe(SheetPopup)
  })
})
