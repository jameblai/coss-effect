import { XIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPanel,
  type DialogParts,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DialogViewport
} from "#ui/dialog"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Group, GroupSeparator } from "#ui/group"
import { Input } from "#ui/input"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Dialog as CossDialog,
  DialogBackdrop as CossDialogBackdrop,
  DialogClose as CossDialogClose,
  DialogContent as CossDialogContent,
  DialogDescription as CossDialogDescription,
  DialogFooter as CossDialogFooter,
  DialogHeader as CossDialogHeader,
  DialogOverlay as CossDialogOverlay,
  DialogPanel as CossDialogPanel,
  DialogPopup as CossDialogPopup,
  DialogPortal as CossDialogPortal,
  DialogPrimitive as CossDialogPrimitive,
  DialogTitle as CossDialogTitle,
  DialogTrigger as CossDialogTrigger,
  DialogViewport as CossDialogViewport
} from "@coss/ui/components/dialog"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { Group as CossGroup, GroupSeparator as CossGroupSeparator } from "@coss/ui/components/group"
import { Input as CossInput } from "@coss/ui/components/input"
import type { Html } from "effect/ui/html"
import { Dialog, DialogTrigger as KitDialogTrigger, Field, Form } from "effect/ui/kit"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// Text styles around a trigger, which a popup drawn beside it would inherit.
const styledAncestor =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

const open = (h: Html.H<never>, view: (dialog: DialogParts) => unknown) =>
  Dialog(h, { props: { open: true }, onEmit: ignore, view: (dialog) => h.div.children(view(dialog) as never) })

const screens = [["desktop", 1280, 800], ["mobile", 400, 800]] as const

const CossFields = ({ fields }: { readonly fields: ReadonlyArray<readonly [label: string, value: string]> }) =>
  fields.map(([label, value]) => (
    <CossField key={label}>
      <CossFieldLabel>{label}</CossFieldLabel>
      <CossInput defaultValue={value} type="text" />
    </CossField>
  ))

const Fields = (h: Html.H<never>, fields: ReadonlyArray<readonly [label: string, value: string]>) =>
  fields.map(([label, value]) =>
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

interface ProfileOptions {
  readonly footer?: "default" | "bare" | undefined
  readonly bottomStickOnMobile?: boolean | undefined
}

const profileFields = [["Name", "Margaret Welsh"], ["Username", "@maggie.welsh"]] as const

/** p-dialog-1, and p-dialog-6 with the bare footer: the profile form. */
const profile = ({ bottomStickOnMobile, footer }: ProfileOptions) =>
  parity({
    reference: (
      <CossDialog open>
        <CossDialogTrigger render={<CossButton variant="outline" />}>Open Dialog</CossDialogTrigger>
        <CossDialogPopup
          className="sm:max-w-sm"
          {...(bottomStickOnMobile === undefined ? {} : { bottomStickOnMobile })}
        >
          <CossDialogHeader>
            <CossDialogTitle>Edit profile</CossDialogTitle>
            <CossDialogDescription>
              Make changes to your profile here. Click save when you&apos;re done.
            </CossDialogDescription>
          </CossDialogHeader>
          <CossForm className="contents">
            <CossDialogPanel className="grid gap-4">
              <CossFields fields={profileFields} />
            </CossDialogPanel>
            <CossDialogFooter {...(footer === undefined ? {} : { variant: footer })}>
              <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
              <CossButton type="submit">Save</CossButton>
            </CossDialogFooter>
          </CossForm>
        </CossDialogPopup>
      </CossDialog>
    ),
    effect: (h) =>
      Dialog(h, {
        props: { open: true },
        onEmit: ignore,
        view: (dialog) =>
          h.div.children(
            Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open Dialog"),
            DialogPopup(h, dialog, { bottomStickOnMobile, class: "sm:max-w-sm" })?.children(
              DialogHeader(h).children(
                DialogTitle(h, dialog).children("Edit profile"),
                DialogDescription(h, dialog).children(
                  "Make changes to your profile here. Click save when you're done."
                )
              ),
              Form(h, {
                onEmit: { Submitted: () => undefined },
                view: (form) =>
                  FormRoot(h, form, { class: "contents" }).children(
                    DialogPanel(h, { class: "grid gap-4", children: Fields(h, profileFields) }),
                    DialogFooter(h, { variant: footer }).children(
                      Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                      Button(h, { props: { type: "submit" } }).children("Save")
                    )
                  )
              })
            )
          )
      })
  })

const clauses = [
  [
    "Acceptance of Terms",
    "By accessing and using this website, users agree to comply with and be bound by these Terms of Service. Users who do not agree with these terms should discontinue use of the website immediately."
  ],
  [
    "User Account Responsibilities",
    "Users are responsible for maintaining the confidentiality of their account credentials. Any activities occurring under a user's account are the sole responsibility of the account holder. Users must notify the website administrators immediately of any unauthorized account access."
  ],
  [
    "Content Usage and Restrictions",
    "The website and its original content are protected by intellectual property laws. Users may not reproduce, distribute, modify, create derivative works, or commercially exploit any content without explicit written permission from the website owners."
  ],
  [
    "Limitation of Liability",
    "The website provides content as is without any warranties. The website owners shall not be liable for direct, indirect, incidental, consequential, or punitive damages arising from user interactions with the platform."
  ],
  [
    "Modifications to Terms",
    "The website reserves the right to modify these terms at any time. Continued use of the website after changes constitutes acceptance of the new terms."
  ],
  [
    "Termination Clause",
    "The website may terminate or suspend user access without prior notice for violations of these terms or for any other reason deemed appropriate by the administration."
  ],
  [
    "Governing Law",
    "These terms are governed by the laws of the jurisdiction where the website is primarily operated, without regard to conflict of law principles."
  ]
] as const

/** p-dialog-5: terms taller than the screen. */
const terms = (options: { readonly scrollFade?: boolean }) =>
  parity({
    reference: (
      <CossDialog open>
        <CossDialogPopup className="sm:max-w-md" showCloseButton={false}>
          <CossDialogHeader>
            <CossDialogTitle>Terms & Conditions</CossDialogTitle>
          </CossDialogHeader>
          <CossDialogPanel {...options}>
            <div className="flex flex-col gap-4 [&_strong]:font-semibold [&_strong]:text-foreground">
              {clauses.map(([title, text]) => (
                <div className="flex flex-col gap-1" key={title}>
                  <p>
                    <strong>{title}</strong>
                  </p>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </CossDialogPanel>
          <CossDialogFooter>
            <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
            <CossButton type="button">I agree</CossButton>
          </CossDialogFooter>
        </CossDialogPopup>
      </CossDialog>
    ),
    effect: (h) =>
      open(h, (dialog) =>
        DialogPopup(h, dialog, { class: "sm:max-w-md", showCloseButton: false })?.children(
          DialogHeader(h).children(DialogTitle(h, dialog).children("Terms & Conditions")),
          DialogPanel(h, {
            ...options,
            children: [
              h.div.class("flex flex-col gap-4 [&_strong]:font-semibold [&_strong]:text-foreground").children(
                clauses.map(([title, text]) =>
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children(title)),
                    h.p.children(text)
                  )
                )
              )
            ]
          }),
          DialogFooter(h).children(
            // An overflowing panel is a Tab stop and would take the focus, being the first.
            Button(h, { element: dialog.initialFocus(DialogClose(h, dialog)), variant: "ghost" }).children("Cancel"),
            Button(h, { props: { type: "button" } }).children("I agree")
          )
        )),
    interact: (body) => {
      const viewport = body.querySelector("[data-slot=scroll-area-viewport]")!
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
      expect(viewport.getAttribute("tabindex")).toBe("0")
      expect(document.activeElement).toBe(body.querySelector("[data-slot=dialog-close]"))
    }
  })

const memberFields = [["Name", "Bora Baloglu"], ["Email", "bora@example.com"]] as const

/**
 * p-dialog-3: a dialog opened from another one's footer, drawn in that footer
 * or beside the outer popup. `innerPanel: false` leaves the outer the only panel.
 */
const nested = (
  options: { readonly inner: boolean; readonly innerPanel?: boolean; readonly beside?: boolean }
) => {
  const innerPanel = options.innerPanel !== false
  const innerPopup = (h: Html.H<never>, inner: DialogParts) =>
    DialogPopup(h, inner, { showCloseButton: false })?.children(
      DialogHeader(h).children(
        DialogTitle(h, inner).children("Edit details"),
        DialogDescription(h, inner).children("Make changes to the member's information.")
      ),
      innerPanel && DialogPanel(h, { class: "grid gap-4", children: Fields(h, memberFields) }),
      DialogFooter(h, { variant: innerPanel ? "default" : "bare" }).children(
        Button(h, { element: DialogClose(h, inner), variant: "ghost" }).children("Cancel"),
        Button(h, { props: { type: "submit" } }).children("Save changes")
      )
    )
  const inside = (h: Html.H<never>) =>
    Dialog(h, {
      key: "details",
      props: { open: options.inner },
      onEmit: ignore,
      view: (inner) =>
        DialogFooter(h).children(
          Button(h, { element: DialogTrigger(h, inner), variant: "outline" }).children("Edit details"),
          innerPopup(h, inner)
        )
    })
  const besideTrigger = (h: Html.H<never>) =>
    DialogFooter(h).children(
      Button(h, {
        element: KitDialogTrigger(h, { props: { open: options.inner, popupId: "details" } }),
        variant: "outline"
      }).children("Edit details")
    )
  return parity({
    reference: (
      <CossDialog open>
        <CossDialogPopup showCloseButton={false}>
          <CossDialogHeader>
            <CossDialogTitle>Manage team member</CossDialogTitle>
            <CossDialogDescription>View and manage a user in your team.</CossDialogDescription>
          </CossDialogHeader>
          <CossDialogPanel className="grid gap-4">
            {memberFields.map(([label, value]) => (
              <div className="grid gap-1" key={label}>
                <p className="text-muted-foreground text-sm">{label}</p>
                <p className="font-medium text-sm">{value}</p>
              </div>
            ))}
          </CossDialogPanel>
          <CossDialogFooter>
            <CossDialog open={options.inner}>
              <CossDialogTrigger render={<CossButton variant="outline" />}>Edit details</CossDialogTrigger>
              <CossDialogPopup showCloseButton={false}>
                <CossDialogHeader>
                  <CossDialogTitle>Edit details</CossDialogTitle>
                  <CossDialogDescription>Make changes to the member&apos;s information.</CossDialogDescription>
                </CossDialogHeader>
                {innerPanel && (
                  <CossDialogPanel className="grid gap-4">
                    <CossFields fields={memberFields} />
                  </CossDialogPanel>
                )}
                <CossDialogFooter variant={innerPanel ? "default" : "bare"}>
                  <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
                  <CossButton type="submit">Save changes</CossButton>
                </CossDialogFooter>
              </CossDialogPopup>
            </CossDialog>
          </CossDialogFooter>
        </CossDialogPopup>
      </CossDialog>
    ),
    effect: (h) =>
      Dialog(h, {
        key: "member",
        props: { open: true },
        onEmit: ignore,
        view: (outer) =>
          h.div.children(
            DialogPopup(h, outer, { showCloseButton: false })?.children(
              DialogHeader(h).children(
                DialogTitle(h, outer).children("Manage team member"),
                DialogDescription(h, outer).children("View and manage a user in your team.")
              ),
              DialogPanel(h, {
                class: "grid gap-4",
                children: memberFields.map(([label, value]) =>
                  h.div.class("grid gap-1").children(
                    h.p.class("text-muted-foreground text-sm").children(label),
                    h.p.class("font-medium text-sm").children(value)
                  )
                )
              }),
              options.beside === true ? besideTrigger(h) : inside(h)
            ),
            options.beside === true && Dialog(h, {
              key: "details",
              props: { id: "details", open: options.inner },
              onEmit: ignore,
              view: (inner) => h.div.children(innerPopup(h, inner))
            })
          )
      })
  })
}

type Section = "header" | "panel" | "footer"

/** Dialogs drawn one in the other, each with some of the sections. */
const stacked = (
  levels: ReadonlyArray<{
    readonly sections: ReadonlyArray<Section>
    readonly footer?: "default" | "bare"
  }>,
  options: { readonly beside?: boolean } = {}
) => {
  const referenceAt = (index: number): ReactNode => {
    const level = levels[index]
    return level !== undefined && (
      <CossDialog open>
        <CossDialogPopup showCloseButton={false}>
          {level.sections.includes("header") && (
            <CossDialogHeader>
              <CossDialogTitle>{`Level ${index + 1}`}</CossDialogTitle>
            </CossDialogHeader>
          )}
          {level.sections.includes("panel") && <CossDialogPanel>Body</CossDialogPanel>}
          {level.sections.includes("footer") && (
            <CossDialogFooter variant={level.footer ?? "bare"}>
              <CossButton>Save</CossButton>
            </CossDialogFooter>
          )}
          {referenceAt(index + 1)}
        </CossDialogPopup>
      </CossDialog>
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
          DialogPopup(h, parts, { showCloseButton: false })?.children(
            level.sections.includes("header") &&
              DialogHeader(h).children(DialogTitle(h, parts).children(`Level ${index + 1}`)),
            level.sections.includes("panel") && DialogPanel(h, { children: ["Body"] }),
            level.sections.includes("footer") &&
              DialogFooter(h, { variant: level.footer ?? "bare" }).children(Button(h).children("Save")),
            options.beside !== true && effectAt(h, index + 1) as never
          ),
          options.beside === true && effectAt(h, index + 1) as never
        )
    })
  }
  return parity({ reference: referenceAt(0), effect: (h) => effectAt(h, 0) })
}

describe("dialog", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed", async () => {
    const result = await parity({
      reference: (
        <CossDialog>
          <CossDialogTrigger render={<CossButton variant="outline" />}>Open</CossDialogTrigger>
          <CossDialogPopup>
            <CossDialogTitle>Title</CossDialogTitle>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: false },
          onEmit: ignore,
          view: (dialog) =>
            h.div.children(
              Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
              DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Title"))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogTrigger render={<CossButton variant="outline" />}>Open</CossDialogTrigger>
          <CossDialogPopup>
            <CossDialogHeader>
              <CossDialogTitle>Title</CossDialogTitle>
              <CossDialogDescription>Description</CossDialogDescription>
            </CossDialogHeader>
            <CossDialogPanel>Body</CossDialogPanel>
            <CossDialogFooter>
              <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
              <CossButton>Save</CossButton>
            </CossDialogFooter>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignore,
          view: (dialog) =>
            h.div.children(
              Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
              DialogPopup(h, dialog)?.children(
                DialogHeader(h).children(
                  DialogTitle(h, dialog).children("Title"),
                  DialogDescription(h, dialog).children("Description")
                ),
                DialogPanel(h, { children: ["Body"] }),
                DialogFooter(h).children(
                  Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                  Button(h).children("Save")
                )
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("bare footer, no close button, not stuck to the bottom", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPopup showCloseButton={false} bottomStickOnMobile={false} className="max-w-sm">
            <CossDialogFooter variant="bare" className="gap-4">
              <CossButton>Save</CossButton>
            </CossDialogFooter>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignore,
          view: (dialog) =>
            h.div.children(
              DialogPopup(h, dialog, { showCloseButton: false, bottomStickOnMobile: false, class: "max-w-sm" })
                ?.children(DialogFooter(h, { variant: "bare", class: "gap-4" }).children(Button(h).children("Save")))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const [screen, width, height] of screens) {
    for (const footer of [undefined, "bare"] as const) {
      for (const bottomStickOnMobile of [undefined, false] as const) {
        const placed = bottomStickOnMobile === false ? "centred" : "stuck to the bottom"
        it(`edit profile, ${footer ?? "default"} footer, ${placed}, ${screen}`, async () => {
          await page.viewport(width, height)
          const result = await profile({ bottomStickOnMobile, footer })
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
        })
      }
    }

    for (const scrollFade of [undefined, false] as const) {
      it(`terms taller than the screen, ${scrollFade === false ? "not faded" : "faded"} at the edges, ${screen}`, async () => {
        await page.viewport(width, height)
        const result = await terms(scrollFade === undefined ? {} : { scrollFade })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }

    for (
      const [name, options] of [
        ["a dialog that another one opens from its footer, closed", { inner: false }],
        ["a nested dialog", { inner: true }],
        ["a nested dialog without a panel, under one that has one", { inner: true, innerPanel: false }],
        ["a nested dialog drawn beside the outer popup", { inner: true, beside: true }],
        ["a nested dialog drawn beside, without a panel", { inner: true, beside: true, innerPanel: false }]
      ] as const
    ) {
      it(`${name}, ${screen}`, async () => {
        await page.viewport(width, height)
        const result = await nested(options)
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  // Each spaces its sections by its own, not by those of the ones around it or in it.
  for (
    const [name, levels] of [
      ["the second without a panel", [["header", "panel", "footer"], ["header", "footer"], [
        "header",
        "panel",
        "footer"
      ]]],
      ["the third without a panel", [["header", "panel", "footer"], ["header", "panel", "footer"], [
        "header",
        "footer"
      ]]],
      ["a panel alone over the others", [["header", "footer"], ["header", "footer"], ["panel"]]],
      ["four alike", Array.from({ length: 4 }, () => ["header", "panel", "footer"] as const)]
    ] as const
  ) {
    for (const [screen, width, height] of screens) {
      it(`dialogs one in the other: ${name}, ${screen}`, async () => {
        await page.viewport(width, height)
        const result = await stacked(levels.map((sections) => ({ sections })))
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  // Drawn in each other, they are told apart three deep only.
  it("four dialogs of different sections, each beside the popup it is nested in", async () => {
    const result = await stacked([
      { sections: ["header", "panel", "footer"] },
      { sections: ["header", "footer"] },
      { sections: ["header", "panel", "footer"] },
      { sections: ["header", "footer"] }
    ], { beside: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("edit profile, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await profile({})
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every part with a class of its own, and an unstyled close button", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogContent className="max-w-xs bg-card">
            <CossDialogHeader className="gap-4 p-4">
              <CossDialogTitle className="text-lg">Title</CossDialogTitle>
              <CossDialogDescription className="text-xs">Description</CossDialogDescription>
            </CossDialogHeader>
            <CossDialogPanel className="p-2">Body</CossDialogPanel>
            <CossDialogFooter className="gap-4 px-4">
              <CossDialogClose>Plain close</CossDialogClose>
            </CossDialogFooter>
          </CossDialogContent>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (dialog) =>
          DialogContent(h, dialog, { class: "max-w-xs bg-card" })?.children(
            DialogHeader(h, { class: "gap-4 p-4" }).children(
              DialogTitle(h, dialog, { class: "text-lg" }).children("Title"),
              DialogDescription(h, dialog, { class: "text-xs" }).children("Description")
            ),
            DialogPanel(h, { class: "p-2", children: ["Body"] }),
            DialogFooter(h, { class: "gap-4 px-4" }).children(DialogClose(h, dialog).children("Plain close"))
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("header, title, panel and footer drawn as other tags, with attributes", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPopup>
            <CossDialogHeader className="gap-4" render={<header className="own" />}>
              <CossDialogTitle className="text-lg" render={<h3 />}>Title</CossDialogTitle>
            </CossDialogHeader>
            <CossDialogPanel aria-label="Terms" className="gap-4" render={<section className="own" />}>
              Body
            </CossDialogPanel>
            <CossDialogFooter render={<footer className="own" />} variant="bare">Actions</CossDialogFooter>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (dialog) =>
          DialogPopup(h, dialog)?.children(
            DialogHeader(h, { class: "gap-4", element: h.header.class("own") }).children(
              DialogTitle(h, dialog, { class: "text-lg", element: h.h3 }).children("Title")
            ),
            DialogPanel(h, {
              class: "gap-4",
              element: h.section.class("own").attr("aria-label", "Terms"),
              children: ["Body"]
            }),
            DialogFooter(h, { element: h.footer.class("own"), variant: "bare" }).children("Actions")
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a close button of the caller's own, renamed and placed elsewhere", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPopup closeProps={{ "aria-label": "Dismiss", className: "absolute start-2 top-2" }}>
            <CossDialogTitle>Title</CossDialogTitle>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (dialog) =>
          DialogPopup(h, dialog, { showCloseButton: false })?.children(
            DialogTitle(h, dialog).children("Title"),
            Button(h, {
              class: "absolute start-2 top-2",
              element: DialogClose(h, dialog).attr("aria-label", "Dismiss"),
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
        <CossDialog open>
          <CossDialogPopup>
            <CossDialogHeader>
              <CossDialogTitle>Title</CossDialogTitle>
            </CossDialogHeader>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(
          h,
          (dialog) =>
            DialogPopup(h, dialog)?.children(DialogHeader(h).children(DialogTitle(h, dialog).children("Title")))
        ),
      interact: async (body) => {
        const close = body.querySelector("[aria-label=Close]")!
        await userEvent.hover(body.querySelector("[data-slot=dialog-title]")!)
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
        <CossDialog open>
          <CossDialogPopup>
            <CossDialogHeader>
              <CossDialogTitle>Title</CossDialogTitle>
            </CossDialogHeader>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(
          h,
          (dialog) =>
            DialogPopup(h, dialog)?.children(DialogHeader(h).children(DialogTitle(h, dialog).children("Title")))
        ),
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

  it("in text styled another way", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <div className={styledAncestor}>
            <CossDialogTrigger render={<CossButton variant="outline" />}>Open</CossDialogTrigger>
          </div>
          <CossDialogPopup>
            <CossDialogHeader>
              <CossDialogTitle>Edit profile</CossDialogTitle>
              <CossDialogDescription>
                Make changes to your profile here. Click save when you are done, or close it to keep the profile as it
                was before.
              </CossDialogDescription>
            </CossDialogHeader>
            <CossDialogPanel>
              <p>Version 1.10</p>
              <CossInput aria-label="Name" defaultValue="Margaret Welsh" type="text" />
            </CossDialogPanel>
            <CossDialogFooter>
              Not saved
              <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
            </CossDialogFooter>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: true },
          onEmit: ignore,
          view: (dialog) =>
            h.div.class(styledAncestor).children(
              Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
              DialogPopup(h, dialog)?.children(
                DialogHeader(h).children(
                  DialogTitle(h, dialog).children("Edit profile"),
                  DialogDescription(h, dialog).children(
                    "Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before."
                  )
                ),
                DialogPanel(h, {
                  children: [
                    h.p.children("Version 1.10"),
                    Input(h, {}).attrs({ "aria-label": "Name", type: "text", value: "Margaret Welsh" })
                  ]
                }),
                DialogFooter(h).children(
                  "Not saved",
                  Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel")
                )
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // A view returns one node: the group itself, so that its classes still see its buttons.
  const inGroup = (isOpen: boolean) =>
    parity({
      reference: (
        <CossDialog open={isOpen}>
          <CossGroup>
            <CossDialogTrigger render={<CossButton variant="outline" />}>Edit</CossDialogTrigger>
            <CossGroupSeparator />
            <CossButton id="archive" variant="outline">Archive</CossButton>
          </CossGroup>
          <CossDialogPopup>
            <CossDialogTitle>Edit</CossDialogTitle>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: isOpen },
          onEmit: ignore,
          view: (dialog) =>
            Group(h).children(
              Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Edit"),
              GroupSeparator(h),
              Button(h, { variant: "outline" }).attr("id", "archive").children("Archive"),
              DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Edit"))
            )
        })
    })

  it("in a Group that the kit's view returns, closed", async () => {
    const result = await inGroup(false)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a Group that the kit's view returns, open", async () => {
    const result = await inGroup(true)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a header and a footer alone (p-dialog-2)", async () => {
    const result = await stacked([{ sections: ["header", "footer"], footer: "default" }])
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the layers composed by hand", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPortal>
            <CossDialogBackdrop className="bg-black/64" />
            <CossDialogViewport className="p-2">
              <CossDialogPrimitive.Popup>
                <CossDialogTitle>Title</CossDialogTitle>
              </CossDialogPrimitive.Popup>
            </CossDialogViewport>
          </CossDialogPortal>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (dialog) =>
          DialogPortal(h, dialog)?.children(
            DialogBackdrop(h, dialog, { class: "bg-black/64" }),
            DialogViewport(h, dialog, { class: "p-2" }).children(
              dialog.popup(h.div).children(DialogTitle(h, dialog).children("Title"))
            )
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a dialog opened from a panel that scrolls, under the pointer", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPopup>
            <CossDialogPanel>
              <CossDialog open>
                <CossDialogTrigger>Details</CossDialogTrigger>
                <CossDialogPopup>
                  <CossDialogTitle>Inner</CossDialogTitle>
                </CossDialogPopup>
              </CossDialog>
              <div className="h-[1200px]">Tall</div>
            </CossDialogPanel>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (outer) =>
          DialogPopup(h, outer)?.children(
            DialogPanel(h, {
              children: [
                Dialog(h, {
                  key: "inner",
                  props: { open: true },
                  onEmit: ignore,
                  view: (inner) =>
                    h.div.children(
                      DialogTrigger(h, inner).children("Details"),
                      DialogPopup(h, inner)?.children(DialogTitle(h, inner).children("Inner"))
                    )
                }),
                h.div.class("h-[1200px]").children("Tall")
              ]
            })
          )),
      interact: async (body) => {
        const title = body.querySelector("[data-slot=dialog-title]")!
        await userEvent.hover(title)
        expect(title.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("closed but kept in the document", async () => {
    const result = await parity({
      reference: (
        <CossDialog open={false}>
          <CossDialogPopup portalProps={{ keepMounted: true }}>
            <CossDialogTitle>Title</CossDialogTitle>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        Dialog(h, {
          props: { open: false, keepMounted: true },
          onEmit: ignore,
          view: (dialog) => h.div.children(DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Title")))
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the overlay and content aliases are the backdrop and the popup", () => {
    expect(CossDialogOverlay).toBe(CossDialogBackdrop)
    expect(DialogOverlay).toBe(DialogBackdrop)
    expect(CossDialogContent).toBe(CossDialogPopup)
    expect(DialogContent).toBe(DialogPopup)
  })
})
