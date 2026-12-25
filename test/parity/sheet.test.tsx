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
import { Dialog, DialogTrigger, Field, Form } from "effect/ui/kit"
import type { CSSProperties, ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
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

// Text styles around a trigger, which a popup drawn beside it would inherit.
const styledAncestor =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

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

type Section = "header" | "panel" | "footer"

/** Sheets drawn one in the other, each with some of the sections, on an edge of its own. */
const stacked = (
  levels: ReadonlyArray<{
    readonly sections: ReadonlyArray<Section>
    readonly footer?: "default" | "bare"
    readonly side: SheetSide
    readonly variant?: SheetVariant
  }>,
  options: { readonly beside?: boolean } = {}
) => {
  const referenceAt = (index: number): ReactNode => {
    const level = levels[index]
    return level !== undefined && (
      <CossSheet open>
        <CossSheetPopup showCloseButton={false} side={level.side} variant={level.variant ?? "default"}>
          {level.sections.includes("header") && (
            <CossSheetHeader>
              <CossSheetTitle>{`Level ${index + 1}`}</CossSheetTitle>
            </CossSheetHeader>
          )}
          {level.sections.includes("panel") && <CossSheetPanel>Body</CossSheetPanel>}
          {level.sections.includes("footer") && (
            <CossSheetFooter variant={level.footer ?? "bare"}>
              <CossButton>Save</CossButton>
            </CossSheetFooter>
          )}
          {referenceAt(index + 1)}
        </CossSheetPopup>
      </CossSheet>
    )
  }
  const effectAt = (h: Html.H<never>, index: number): unknown => {
    const level = levels[index]
    return level !== undefined && Dialog(h, {
      key: `level-${index}`,
      props: { open: true },
      onEmit: ignore,
      view: (parts) =>
        h.div.children(
          SheetPopup(h, parts, { showCloseButton: false, side: level.side, variant: level.variant })?.children(
            level.sections.includes("header") &&
              SheetHeader(h).children(SheetTitle(h, parts).children(`Level ${index + 1}`)),
            level.sections.includes("panel") && SheetPanel(h, { children: ["Body"] }),
            level.sections.includes("footer") &&
              SheetFooter(h, { variant: level.footer ?? "bare" }).children(Button(h).children("Save")),
            options.beside !== true && effectAt(h, index + 1) as never
          ),
          options.beside === true && effectAt(h, index + 1) as never
        )
    })
  }
  return parity({ reference: referenceAt(0), effect: (h) => effectAt(h, 0) })
}

describe("sheet", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed", async () => {
    const result = await parity({
      ...profile(undefined, false)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const variant of [undefined, "inset"] as const) {
    it(`edit profile, ${variant ?? "default"}`, async () => {
      const result = await parity(profile(variant, true))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  for (const variant of variants) {
    it(`edit profile, ${variant}, in the dark theme`, async () => {
      document.documentElement.classList.add("dark")
      const result = await parity(profile(variant, true))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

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
                ))
          })
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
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
              // An overflowing panel is a Tab stop and would take the focus, being the first.
              SheetFooter(h, { variant: "bare" }).children(sheet.initialFocus(Button(h).children("Save")))
            ))
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a close button of the caller's own, renamed and placed elsewhere", async () => {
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
          SheetPopup(h, sheet, { showCloseButton: false })?.children(
            SheetTitle(h, sheet).children("Title"),
            Button(h, {
              class: "absolute start-2 top-2",
              element: SheetClose(h, sheet).attr("aria-label", "Dismiss"),
              size: "icon",
              variant: "ghost"
            }).children(XIcon(h))
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the corner's close button, hovered", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetHeader>
              <CossSheetTitle>Title</CossSheetTitle>
            </CossSheetHeader>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet)?.children(SheetHeader(h).children(SheetTitle(h, sheet).children("Title")))),
      interact: async (body) => {
        const close = body.querySelector("[aria-label=Close]")!
        await userEvent.hover(body.querySelector("[data-slot=sheet-title]")!)
        await userEvent.hover(close)
        expect(close.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the corner's close button, focused with the keyboard", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetHeader>
              <CossSheetTitle>Title</CossSheetTitle>
            </CossSheetHeader>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (sheet) =>
          SheetPopup(h, sheet)?.children(SheetHeader(h).children(SheetTitle(h, sheet).children("Title")))),
      interact: async (body) => {
        const close = body.querySelector<HTMLElement>("[aria-label=Close]")!
        await userEvent.keyboard("{Tab}")
        await expect.poll(() => document.activeElement).toBe(close)
        expect(close.matches(":focus-visible")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
            ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in text styled another way", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <div className={styledAncestor}>
            <CossSheetTrigger render={<CossButton variant="outline" />}>Open</CossSheetTrigger>
          </div>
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
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        })
    })
    expect(result.pixels).toEqual([])
    // Neither side shows anything: the kit hides the portal around the layers, and makes them inert.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > sheet-backdrop: display "none" is "block"",
        "div[2] > sheet-backdrop: pointer-events "auto" is "none"",
        "div[2] > sheet-viewport: display "none" is "flex"",
        "div[2] > sheet-viewport > sheet-popup: interactivity "auto" is "inert"",
      ]
    `)
  })

  it("a sheet nested in another one, on the other side", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetTitle>Outer</CossSheetTitle>
            <CossSheet open>
              <CossSheetPopup side="left">
                <CossSheetTitle>Inner</CossSheetTitle>
              </CossSheetPopup>
            </CossSheet>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          SheetPopup(h, outer)?.children(
            SheetTitle(h, outer).children("Outer"),
            Dialog(h, {
              key: "inner",
              props: { open: true },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(SheetPopup(h, inner, { side: "left" })?.children(SheetTitle(h, inner).children("Inner")))
            })
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a default sheet nested in an inset one keeps its footer's corners square", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup showCloseButton={false} side="right" variant="inset">
            <CossSheetTitle>Outer</CossSheetTitle>
            <CossSheet open>
              <CossSheetPopup showCloseButton={false} side="left" variant="default">
                <CossSheetTitle>Inner</CossSheetTitle>
                <CossSheetFooter>
                  <CossSheetClose>Cancel</CossSheetClose>
                </CossSheetFooter>
              </CossSheetPopup>
            </CossSheet>
            <CossSheetFooter>Outer actions</CossSheetFooter>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          SheetPopup(h, outer, { showCloseButton: false, side: "right", variant: "inset" })?.children(
            SheetTitle(h, outer).children("Outer"),
            Dialog(h, {
              key: "inner",
              props: { open: true },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(
                  SheetPopup(h, inner, { showCloseButton: false, side: "left", variant: "default" })?.children(
                    SheetTitle(h, inner).children("Inner"),
                    SheetFooter(h).children(SheetClose(h, inner).children("Cancel"))
                  )
                )
            }),
            SheetFooter(h).children("Outer actions")
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("an inset sheet nested in an inset one rounds its own footer", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup showCloseButton={false} side="right" variant="inset">
            <CossSheetTitle>Outer</CossSheetTitle>
            <CossSheet open>
              <CossSheetPopup showCloseButton={false} side="left" variant="inset">
                <CossSheetTitle>Inner</CossSheetTitle>
                <CossSheetFooter>
                  <CossSheetClose>Cancel</CossSheetClose>
                </CossSheetFooter>
              </CossSheetPopup>
            </CossSheet>
            <CossSheetFooter>Outer actions</CossSheetFooter>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          SheetPopup(h, outer, { showCloseButton: false, side: "right", variant: "inset" })?.children(
            SheetTitle(h, outer).children("Outer"),
            Dialog(h, {
              key: "inner",
              props: { open: true },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(
                  SheetPopup(h, inner, { showCloseButton: false, side: "left", variant: "inset" })?.children(
                    SheetTitle(h, inner).children("Inner"),
                    SheetFooter(h).children(SheetClose(h, inner).children("Cancel"))
                  )
                )
            }),
            SheetFooter(h).children("Outer actions")
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const nestedWithoutPanel = (beside: boolean) =>
    parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetPanel>Body</CossSheetPanel>
            <CossSheetFooter>
              <CossSheet open>
                <CossSheetTrigger>Details</CossSheetTrigger>
                <CossSheetPopup side="left">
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
      effect: (h) => {
        const innerPopup = (inner: SheetParts) =>
          SheetPopup(h, inner, { side: "left" })?.children(
            SheetHeader(h).children(SheetTitle(h, inner).children("Inner")),
            SheetFooter(h, { variant: "bare" }).children(Button(h).children("Save"))
          )
        return open(h, (outer) =>
          h.div.children(
            SheetPopup(h, outer)?.children(
              SheetPanel(h, { children: ["Body"] }),
              beside
                ? SheetFooter(h).children(
                  DialogTrigger(h, { props: { open: true, popupId: "details" } }).children("Details")
                )
                : Dialog(h, {
                  key: "inner",
                  props: { open: true },
                  onEmit: ignore,
                  view: (inner) =>
                    SheetFooter(h).children(SheetTrigger(h, inner).children("Details"), innerPopup(inner))
                })
            ),
            beside && Dialog(h, {
              key: "inner",
              props: { id: "details", open: true },
              onEmit: ignore,
              view: (inner) => h.div.children(innerPopup(inner))
            })
          ))
      }
    })

  it("a nested sheet without a panel, under one that has one", async () => {
    const result = await nestedWithoutPanel(false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a nested sheet without a panel, drawn beside the outer popup", async () => {
    const result = await nestedWithoutPanel(true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // Each spaces its sections by its own, not by those of the ones around it or in it.
  for (
    const [name, levels] of [
      ["the second without a panel", [["header", "panel", "footer"], ["header", "footer"], ["header", "panel", "footer"]]],
      ["the third without a panel", [["header", "panel", "footer"], ["header", "panel", "footer"], ["header", "footer"]]],
      ["a panel alone over the others", [["header", "footer"], ["header", "footer"], ["panel"]]],
      ["four alike", Array.from({ length: 4 }, () => ["header", "panel", "footer"] as const)]
    ] as const
  ) {
    for (const [screen, width, height] of screens) {
      it(`sheets one in the other: ${name}, ${screen}`, async () => {
        await page.viewport(width, height)
        const result = await stacked(levels.map((sections, index) => ({ sections, side: sides[index]! })))
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  // Drawn in each other, they are told apart three deep only.
  it("four sheets of different sections, each beside the popup it is nested in", async () => {
    const result = await stacked([
      { sections: ["header", "panel", "footer"], side: "right" },
      { sections: ["header", "footer"], side: "left" },
      { sections: ["header", "panel", "footer"], side: "top" },
      { sections: ["header", "footer"], side: "bottom" }
    ], { beside: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a sheet opened from a panel that scrolls, under the pointer", async () => {
    const result = await parity({
      reference: (
        <CossSheet open>
          <CossSheetPopup>
            <CossSheetPanel>
              <CossSheet open>
                <CossSheetTrigger>Details</CossSheetTrigger>
                <CossSheetPopup side="left">
                  <CossSheetTitle>Inner</CossSheetTitle>
                </CossSheetPopup>
              </CossSheet>
              <div className="h-[1200px]">Tall</div>
            </CossSheetPanel>
          </CossSheetPopup>
        </CossSheet>
      ),
      effect: (h) =>
        open(h, (outer) =>
          SheetPopup(h, outer)?.children(
            SheetPanel(h, {
              children: [
                Dialog(h, {
                  key: "inner",
                  props: { open: true },
                  onEmit: ignore,
                  view: (inner) =>
                    h.div.children(
                      SheetTrigger(h, inner).children("Details"),
                      SheetPopup(h, inner, { side: "left" })?.children(SheetTitle(h, inner).children("Inner"))
                    )
                }),
                h.div.class("h-[1200px]").children("Tall")
              ]
            })
          )),
      interact: async (body) => {
        const title = body.querySelector("[data-slot=sheet-title]")!
        await userEvent.hover(title)
        expect(title.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("sheets one in the other round their own footers alone", async () => {
    for (
      const variants of [
        ["inset", "default", "inset"],
        ["default", "inset", "default"],
        ["inset", "inset", "default"]
      ] as const
    ) {
      const result = await stacked(variants.map((variant, index) => ({
        sections: ["header", "footer"],
        footer: "default",
        side: (["right", "left", "bottom"] as const)[index]!,
        variant
      })))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    }
  })

  it("the overlay alias is the backdrop", () => {
    expect(CossSheetOverlay).toBe(CossSheetBackdrop)
    expect(SheetOverlay).toBe(SheetBackdrop)
    expect(SheetContent).toBe(SheetPopup)
  })
})
