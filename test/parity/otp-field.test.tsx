import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import {
  OTPField as CossOTPField,
  OTPFieldInput as CossOTPFieldInput,
  OTPFieldSeparator as CossOTPFieldSeparator
} from "@coss/ui/components/otp-field"
import { Redacted } from "effect"
import type { Html } from "effect/ui/html"
import { Field, OTPField, type OTPFieldProps } from "effect/ui/kit"
import type { ComponentProps, ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { OTPFieldInput, type OTPFieldParts, OTPFieldRoot, OTPFieldSeparator, type OTPFieldSize } from "#ui/otp-field"
import { parity, type ParityOptions } from "../support/parity.tsx"

const ignored = { Updated: () => undefined, Completed: () => undefined, Rejected: () => undefined }

/** The kit names each slot by a hidden element that holds its position, one per slot, at the end of the root. */
const compare = (options: ParityOptions) =>
  parity({ ...options, remove: { effect: ["[data-slot=otp-field] > span[hidden]"] } })

const slotName = (index: number, length: number) => (index === 0 ? undefined : `Character ${index + 1} of ${length}`)

interface CossSlotProps {
  readonly "aria-invalid"?: "true"
  readonly className?: string
  readonly placeholder?: string
}

const CossCode = ({ slotProps, ...props }: ComponentProps<typeof CossOTPField> & { slotProps?: CossSlotProps }) => (
  <CossOTPField {...props}>
    {Array.from({ length: props.length }, (_, index) => (
      <CossOTPFieldInput aria-label={slotName(index, props.length)} key={index} {...slotProps} />
    ))}
  </CossOTPField>
)

interface CodeOptions {
  readonly size?: OTPFieldSize
  readonly class?: string
  readonly slotClass?: string
  readonly slot?: Html.Attributes
  readonly label?: string
  readonly rootElement?: ReturnType<Html.H<never>["div"]["attr"]>
  readonly slotElement?: () => ReturnType<Html.H<never>["input"]["attr"]>
}

type CodeProps = Omit<OTPFieldProps, "value"> & { readonly value?: string }

const slotOf = (h: Html.H<never>, otpField: OTPFieldParts, index: number, options: CodeOptions = {}) =>
  OTPFieldInput(h, otpField, { index, class: options.slotClass, element: options.slotElement?.() })
    .attr("aria-label", slotName(index, otpField.length))
    .attrs(options.slot ?? {})

/** With an `id`, which gives each slot one as the reference always does. */
const Code = (h: Html.H<never>, { value = "", id = "code", ...props }: CodeProps, options: CodeOptions = {}) =>
  OTPField(h, {
    props: { ...props, id, value: Redacted.make(value) },
    onEmit: ignored,
    view: (otpField) =>
      OTPFieldRoot(h, otpField, { size: options.size, class: options.class, element: options.rootElement })
        .attr("aria-label", options.label)
        .children(Array.from({ length: otpField.length }, (_, index) => slotOf(h, otpField, index, options)))
  })

const focusSlot = (index: number) => (body: HTMLElement) =>
  body.querySelectorAll<HTMLElement>("[data-slot=otp-field-input]")[index]!.focus()

const CossLabelled = ({ children, label, ...props }: ComponentProps<typeof CossField> & { label: string; children: ReactNode }) => (
  <CossField className="items-center" {...props}>
    <CossFieldLabel>{label}</CossFieldLabel>
    {children}
  </CossField>
)

// What stays pinned is the kit's own: the hidden positions and the names made of them (on the first slot too, and
// the root's `id` they point at), and a field's description and error read on each slot rather than on the root.
describe("otp-field", () => {
  afterEach(() => page.viewport(1280, 800))

  for (const size of ["default", "lg"] as const) {
    for (const width of [1280, 480]) {
      it(`size ${size}, ${width}px wide`, async () => {
        await page.viewport(width, 800)
        const result = await compare({
          reference: <CossCode aria-label="Code" length={4} size={size} />,
          effect: (h) => Code(h, { length: 4 }, { size, label: "Code" })
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "otp-field: id (absent) is "(generated)"",
            "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
          ]
        `)
      })
    }
  }

  it("no size given", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" length={6} />,
      effect: (h) => Code(h, { length: 6 }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("no id given", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" length={4} />,
      effect: (h) =>
        OTPField(h, {
          props: { length: 4, value: Redacted.make("") },
          onEmit: ignored,
          view: (otpField) =>
            OTPFieldRoot(h, otpField)
              .attr("aria-label", "Code")
              .children([0, 1, 2, 3].map((index) => slotOf(h, otpField, index)))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
        "otp-field > otp-field-input[1]: id "(generated)" is (absent)",
        "otp-field > otp-field-input[2]: id "(generated)" is (absent)",
        "otp-field > otp-field-input[3]: id "(generated)" is (absent)",
        "otp-field > otp-field-input[4]: id "(generated)" is (absent)",
      ]
    `)
  })

  it("partly filled", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12" }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("complete", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="1234" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "1234" }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("masked", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} mask />,
      effect: (h) => Code(h, { length: 4, value: "12", mask: true }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("letters and numbers", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="A7C" length={4} validationType="alphanumeric" />,
      effect: (h) => Code(h, { length: 4, value: "A7C", validationType: "alphanumeric" }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("no validation of its own, with a numeric keyboard", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" inputMode="numeric" length={4} validationType="none" />,
      effect: (h) => Code(h, { length: 4, inputMode: "numeric", validationType: "none" }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("disabled", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="12" disabled length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12", disabled: true }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("read-only and required", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} readOnly required />,
      effect: (h) => Code(h, { length: 4, value: "12", readOnly: true, required: true }, { label: "Code" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("a slot focused", async () => {
    const result = await compare({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12" }, { label: "Code" }),
      interact: focusSlot(1)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  for (const focused of [false, true]) {
    for (const theme of ["light", "dark"]) {
      it(`invalid${focused ? ", focused" : ""}, ${theme}`, async () => {
        const result = await compare({
          reference: (
            <div className={theme}>
              <CossCode aria-label="Code" length={4} slotProps={{ "aria-invalid": "true" }} />
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              Code(h, { length: 4 }, { label: "Code", slot: { "aria-invalid": "true" } })
            ),
          interact: focused ? focusSlot(0) : undefined
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
            "div > otp-field: id (absent) is "(generated)"",
            "div > otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
          ]
        `)
      })
    }
  }

  it("dark", async () => {
    const result = await compare({
      reference: (
        <div className="dark">
          <CossCode aria-label="Code" defaultValue="1" length={4} />
        </div>
      ),
      effect: (h) => h.div.class("dark").children(Code(h, { length: 4, value: "1" }, { label: "Code" }))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "div > otp-field: id (absent) is "(generated)"",
        "div > otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("a placeholder, and classes of its own", async () => {
    const slotClass = "placeholder:text-muted-foreground focus-visible:placeholder:text-transparent"
    const result = await compare({
      reference: (
        <CossCode aria-label="Code" className="gap-4" length={4} slotProps={{ className: slotClass, placeholder: "•" }} />
      ),
      effect: (h) => Code(h, { length: 4 }, { class: "gap-4", label: "Code", slot: { placeholder: "•" }, slotClass })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("two groups with a separator between them", async () => {
    const result = await compare({
      reference: (
        <CossField>
          <CossFieldLabel className="sr-only">Verification code</CossFieldLabel>
          <CossOTPField length={6}>
            {[0, 1, 2].map((index) => <CossOTPFieldInput aria-label={slotName(index, 6)} key={index} />)}
            <CossOTPFieldSeparator />
            {[3, 4, 5].map((index) => <CossOTPFieldInput aria-label={slotName(index, 6)} key={index} />)}
          </CossOTPField>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { id: "code" },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field, { class: "sr-only" }).children("Verification code"),
              OTPField(h, {
                props: { id: "code", length: 6, value: Redacted.make("") },
                onEmit: ignored,
                view: (otpField) =>
                  OTPFieldRoot(h, otpField).children(
                    [0, 1, 2].map((index) => slotOf(h, otpField, index)),
                    OTPFieldSeparator(h),
                    [3, 4, 5].map((index) => slotOf(h, otpField, index))
                  )
              })
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "field > otp-field > otp-field-input[1]: aria-labelledby "@field-label" is "@field-label (missing)"",
      ]
    `)
  })

  it("a separator with a class of its own, horizontal whatever its orientation", async () => {
    const result = await compare({
      reference: (
        <div className="flex h-10 items-center gap-2">
          <CossOTPFieldSeparator className="bg-primary" />
          <CossOTPFieldSeparator className="h-4" orientation="vertical" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex h-10 items-center gap-2").children(
          OTPFieldSeparator(h, { class: "bg-primary" }),
          OTPFieldSeparator(h, { class: "h-4" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("in a field with a description", async () => {
    const result = await compare({
      reference: (
        <CossLabelled label="Verification code">
          <CossCode length={4} />
          <CossFieldDescription>Enter the 4-digit code sent to your email.</CossFieldDescription>
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { id: "code", described: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              FieldLabel(h, field).children("Verification code"),
              Code(h, { length: 4 }, { rootElement: field.focusWithin(h.div), slotElement: () => field.member(h.input) }),
              FieldDescription(h, field).children("Enter the 4-digit code sent to your email.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "field > otp-field: aria-describedby "@field-description" is (absent)",
        "field > otp-field > otp-field-input[1]: aria-describedby (absent) is "@field-description"",
        "field > otp-field > otp-field-input[1]: aria-labelledby "@field-label" is "@field-label (missing)"",
        "field > otp-field > otp-field-input[2]: aria-describedby (absent) is "@field-description"",
        "field > otp-field > otp-field-input[3]: aria-describedby (absent) is "@field-description"",
        "field > otp-field > otp-field-input[4]: aria-describedby (absent) is "@field-description"",
      ]
    `)
  })

  for (const state of ["focused", "left"]) {
    it(`in a field, ${state}`, async () => {
      const result = await compare({
        reference: (
          <CossLabelled label="Verification code">
            <CossCode length={4} />
          </CossLabelled>
        ),
        effect: (h) =>
          Field(h, {
            props: { id: "code" },
            view: (field) =>
              FieldRoot(h, field, { class: "items-center" }).children(
                FieldLabel(h, field).children("Verification code"),
                Code(h, { length: 4 }, { rootElement: field.focusWithin(h.div), slotElement: () => field.member(h.input) })
              )
          }),
        interact: async (body) => {
          focusSlot(0)(body)
          if (state === "left") await userEvent.tab()
        }
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
          "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
          "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
          "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
          "field > otp-field > otp-field-input[1]: aria-labelledby "@field-label" is "@field-label (missing)"",
        ]
      `)
    })
  }

  it("drawn as another tag", async () => {
    const result = await compare({
      reference: (
        <CossOTPField aria-label="Code" className="gap-3" id="code" length={4} render={<section className="p-1" />}>
          {Array.from({ length: 4 }, (_, index) => (
            <CossOTPFieldInput aria-label={slotName(index, 4)} key={index} />
          ))}
        </CossOTPField>
      ),
      effect: (h) =>
        OTPField(h, {
          props: { id: "code", length: 4, value: Redacted.make("") },
          onEmit: ignored,
          view: (otpField) =>
            OTPFieldRoot(h, otpField, { class: "gap-3", element: h.section.class("p-1") })
              .attr("aria-label", "Code")
              .children(Array.from({ length: 4 }, (_, index) => slotOf(h, otpField, index)))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "otp-field: id (absent) is "(generated)"",
        "otp-field > otp-field-input[1]: aria-labelledby (absent) is "@otp-field (missing)"",
      ]
    `)
  })

  it("in an invalid field with its error", async () => {
    const result = await compare({
      reference: (
        <CossLabelled invalid label="Verification code">
          <CossCode defaultValue="6543" length={4} />
          <CossFieldError match>Code must be 1234.</CossFieldError>
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { id: "code", invalid: true, filled: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              FieldLabel(h, field).children("Verification code"),
              Code(h, { length: 4, value: "6543" }, { rootElement: field.focusWithin(h.div), slotElement: () => field.member(h.input) }),
              FieldError(h, field)?.children("Code must be 1234.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "field > otp-field: aria-describedby "@field-error" is (absent)",
        "field > otp-field > otp-field-input[1]: aria-describedby (absent) is "@field-error"",
        "field > otp-field > otp-field-input[1]: aria-labelledby "@field-label" is "@field-label (missing)"",
        "field > otp-field > otp-field-input[2]: aria-describedby (absent) is "@field-error"",
        "field > otp-field > otp-field-input[3]: aria-describedby (absent) is "@field-error"",
        "field > otp-field > otp-field-input[4]: aria-describedby (absent) is "@field-error"",
      ]
    `)
  })

  it("in a disabled field", async () => {
    const result = await compare({
      reference: (
        <CossLabelled disabled label="Verification code">
          <CossCode length={4} />
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { id: "code", disabled: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              FieldLabel(h, field).children("Verification code"),
              Code(h, { length: 4, disabled: field.disabled }, { rootElement: field.focusWithin(h.div), slotElement: () => field.member(h.input) })
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "effect only: <span hidden> (removed by "[data-slot=otp-field] > span[hidden]")",
        "field > otp-field > otp-field-input[1]: aria-labelledby "@field-label" is "@field-label (missing)"",
      ]
    `)
  })
})
