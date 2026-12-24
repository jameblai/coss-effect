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
import { Dialog, Field, Form } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Button } from "#ui/button"
import {
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogCreateHandle,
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
import { parity } from "../support/parity.tsx"

const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

// Base UI moves the popup to a portal at the end of <body>. The kit shows it in the top layer, in place.
const layers = ["[data-slot=dialog-backdrop]", "[data-slot=dialog-viewport]"]

// The text styles a popup shown in place would take from what is around its trigger.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
const triggerAndLayers = ["[data-slot=dialog-trigger]", ...layers]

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
                      Button(h, { type: "submit" }).children("Save")
                    )
                  )
              })
            )
          )
      }),
    scope: triggerAndLayers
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
                  h.div.class("flex flex-col gap-1").children(h.p.children(h.strong.children(title)), h.p.children(text))
                )
              )
            ]
          }),
          DialogFooter(h).children(
            Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
            Button(h, { type: "button" }).children("I agree")
          )
        )),
    scope: layers,
    // The first control has the focus, not the panel that scrolls.
    interact: (body) => {
      const viewport = body.querySelector("[data-slot=scroll-area-viewport]")!
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
      expect(viewport.getAttribute("tabindex")).toBe("0")
      expect(document.activeElement).toBe(body.querySelector("[data-slot=dialog-close]"))
    }
  })

const memberFields = [["Name", "Bora Baloglu"], ["Email", "bora@example.com"]] as const

const layerOf = (name: "outer" | "inner") => `[data-slot=dialog-viewport]:has(> .${name})`

/** p-dialog-3: a dialog opened from another one's footer. `innerPanel: false` leaves the outer the only panel. */
const nested = (options: { readonly inner: boolean; readonly innerPanel?: boolean }, name: "outer" | "inner") => {
  const innerPanel = options.innerPanel !== false
  return parity({
    reference: (
      <CossDialog open>
        <CossDialogPopup className="outer" showCloseButton={false}>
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
              <CossDialogPopup className="inner" showCloseButton={false}>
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
            DialogPopup(h, outer, { class: "outer", showCloseButton: false })?.children(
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
              DialogFooter(h).children(
                Button(h, {
                  element: DialogTrigger(
                    h,
                    // The message type is `never`: there is no message to send.
                    DialogCreateHandle(h, { id: "details", open: options.inner, onPress: undefined as never })
                  ),
                  variant: "outline"
                }).children("Edit details")
              )
            ),
            Dialog(h, {
              key: "details",
              props: { id: "details", open: options.inner },
              onEmit: ignore,
              view: (inner) =>
                h.div.children(
                  DialogPopup(h, inner, { class: "inner", showCloseButton: false })?.children(
                    DialogHeader(h).children(
                      DialogTitle(h, inner).children("Edit details"),
                      DialogDescription(h, inner).children("Make changes to the member's information.")
                    ),
                    innerPanel && DialogPanel(h, { class: "grid gap-4", children: Fields(h, memberFields) }),
                    DialogFooter(h, { variant: innerPanel ? "default" : "bare" }).children(
                      Button(h, { element: DialogClose(h, inner), variant: "ghost" }).children("Cancel"),
                      Button(h, { type: "submit" }).children("Save changes")
                    )
                  )
                )
            })
          )
      }),
    scope: name === "outer" ? ["[data-slot=dialog-backdrop]", layerOf(name)] : [layerOf(name)]
  })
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
        }),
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
        }),
      // Base UI moves the popup to a portal at the end of <body>. The kit shows it in the top layer, in place.
      scope: ["[data-slot=dialog-trigger]", "[data-slot=dialog-backdrop]", "[data-slot=dialog-viewport]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "dialog-trigger: aria-hidden (absent) is "true"",
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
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
        }),
      scope: ["[data-slot=dialog-backdrop]", "[data-slot=dialog-viewport]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  for (const [screen, width, height] of screens) {
    for (const footer of [undefined, "bare"] as const) {
      for (const bottomStickOnMobile of [undefined, false] as const) {
        const placed = bottomStickOnMobile === false ? "centred" : "stuck to the bottom"
        it(`edit profile, ${footer ?? "default"} footer, ${placed}, ${screen}`, async () => {
          await page.viewport(width, height)
          const result = await profile({ bottomStickOnMobile, footer })
          expect(result.design).toEqual([])
          expect(result.rendered).toEqual([])
          expect(result.deviations).toMatchInlineSnapshot(`
            [
              "dialog-trigger: aria-hidden (absent) is "true"",
              "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
              "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
              "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
              "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > field-label: id "(generated)" is (absent)",
              "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
              "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > field-label: id "(generated)" is (absent)",
              "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
            ]
          `)
        })
      }
    }

    for (const scrollFade of [undefined, false] as const) {
      it(`terms taller than the screen, ${scrollFade === false ? "not faded" : "faded"} at the edges, ${screen}`, async () => {
        await page.viewport(width, height)
        const result = await terms(scrollFade === undefined ? {} : { scrollFade })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
            "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
            "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
            "div[2] > dialog-viewport > dialog-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
          ]
        `)
      })
    }

    it(`a dialog that another one opens from its footer, closed, ${screen}`, async () => {
      await page.viewport(width, height)
      const result = await nested({ inner: false }, "outer")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
          "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
          "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > dialog-viewport > dialog-popup > dialog-footer > dialog-trigger: data-dialog-trigger (absent) is "details"",
          "div[2] > dialog-viewport > dialog-popup > dialog-footer > dialog-trigger: id "(generated)" is (absent)",
        ]
      `)
    })

    it(`the dialog behind a nested one, ${screen}`, async () => {
      await page.viewport(width, height)
      const result = await nested({ inner: true }, "outer")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
          "div[2] > dialog-viewport: aria-hidden "true" is (absent)",
          "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
          "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > dialog-viewport > dialog-popup > dialog-footer > dialog-trigger: data-dialog-trigger (absent) is "details"",
          "div[2] > dialog-viewport > dialog-popup > dialog-footer > dialog-trigger: id "(generated)" is (absent)",
        ]
      `)
    })

    it(`the nested dialog, ${screen}`, async () => {
      await page.viewport(width, height)
      const result = await nested({ inner: true }, "inner")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > div > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
          "div[2] > div > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > div > dialog-viewport > dialog-popup > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > field-label: id "(generated)" is (absent)",
          "div[2] > div > dialog-viewport > dialog-popup > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
          "div[2] > div > dialog-viewport > dialog-popup > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > field-label: id "(generated)" is (absent)",
          "div[2] > div > dialog-viewport > dialog-popup > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
        ]
      `)
    })

    it(`a nested dialog without a panel, under one that has one, ${screen}`, async () => {
      await page.viewport(width, height)
      const result = await nested({ inner: true, innerPanel: false }, "inner")
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > div > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        ]
      `)
    })
  }

  it("edit profile, in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await profile({})
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "dialog-trigger: aria-hidden (absent) is "true"",
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > field-label: id "(generated)" is (absent)",
        "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
        "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > field-label: id "(generated)" is (absent)",
        "div[2] > dialog-viewport > dialog-popup > form > div > scroll-area-viewport > scroll-area-content > dialog-panel > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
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
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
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
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("the close button renamed, placed elsewhere and disabled", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogPopup
            closeProps={{ "aria-label": "Dismiss", className: "absolute start-2 top-2", disabled: true, id: "dismiss" }}
          >
            <CossDialogTitle>Title</CossDialogTitle>
          </CossDialogPopup>
        </CossDialog>
      ),
      effect: (h) =>
        open(h, (dialog) =>
          DialogPopup(h, dialog, {
            closeProps: {
              "aria-label": "Dismiss",
              class: "absolute start-2 top-2",
              element: h.button.attrs({ disabled: "", id: "dismiss" })
            }
          })?.children(DialogTitle(h, dialog).children("Title"))),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("inside an ancestor with text styles of its own", async () => {
    const result = await parity({
      reference: (
        <CossDialog open>
          <CossDialogTrigger render={<CossButton variant="outline" />}>Open</CossDialogTrigger>
          <CossDialogPopup>
            <CossDialogHeader>
              <CossDialogTitle>Edit profile</CossDialogTitle>
              <CossDialogDescription>
                Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.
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
                    DialogDescription(h, dialog).children("Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.")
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
        }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > dialog-viewport > dialog-popup > div > scroll-area-viewport > scroll-area-content > dialog-panel > input-control > input: id "(generated)" is (absent)",
      ]
    `)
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
        }),
      scope: ["[data-slot=dialog-trigger]", "[data-slot=separator]", "#archive", ...(isOpen ? layers : [])]
    })

  it("in a Group that the kit's view returns, closed", async () => {
    const result = await inGroup(false)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("in a Group that the kit's view returns, open", async () => {
    const result = await inGroup(true)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "group > dialog-trigger: aria-hidden (absent) is "true"",
        "group > separator: aria-hidden (absent) is "true"",
        "group > button: aria-hidden (absent) is "true"",
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
      ]
    `)
  })

  it("a handle only fits a view of its own messages, and `element` may be undefined", () => {
    type HeaderElement = ReturnType<Html.H<"Saved">["header"]["attr"]>
    const misuse = (h: Html.H<"RequestedOpen">, other: Html.H<"Saved">, element: HeaderElement | undefined) => {
      const handle = DialogCreateHandle(h, { id: "edit", onPress: "RequestedOpen", open: false })
      DialogTrigger(h, handle).attr("id", "trigger").children("Edit")
      // @ts-expect-error a press would send the other view a message it doesn't know
      DialogTrigger(other, handle)
      DialogHeader(other, { element }).children("Edit")
      DialogFooter(other, { element, variant: "bare" }).children("Save")
    }
    expect(misuse).toBeTypeOf("function")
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
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: aria-hidden "true" is (absent)",
        "div[2] > dialog-viewport > div: aria-modal (absent) is "true"",
      ]
    `)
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
          view: (dialog) =>
            h.div.children(DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Title")))
        }),
      scope: layers
    })
    expect(result.design).toEqual([])
    // Neither side shows anything. The kit also makes a closed popup inert and its backdrop deaf to presses.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: pointer-events "auto" is "none"",
        "div[2] > dialog-viewport > dialog-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > dialog-backdrop: style pointer-events (absent) is "none"",
        "div[2] > dialog-viewport > dialog-popup: aria-modal (absent) is "true"",
        "div[2] > dialog-viewport > dialog-popup: inert (absent) is """,
      ]
    `)
  })

  it("the overlay and content aliases are the backdrop and the popup", () => {
    expect(CossDialogOverlay).toBe(CossDialogBackdrop)
    expect(DialogOverlay).toBe(DialogBackdrop)
    expect(CossDialogContent).toBe(CossDialogPopup)
    expect(DialogContent).toBe(DialogPopup)
  })
})
