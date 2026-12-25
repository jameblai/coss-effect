import { FieldDescription, FieldError, FieldLegend, type FieldParts, FieldRoot } from "#ui/field"
import { OTPFieldInput, OTPFieldRoot, OTPFieldSeparator, type OTPFieldSize } from "#ui/otp-field"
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
import { parity } from "../support/parity.tsx"

const ignored = { Updated: () => undefined, Completed: () => undefined, Rejected: () => undefined }

const slotName = (index: number, length: number) => (index === 0 ? undefined : `Character ${index + 1} of ${length}`)

interface CossSlotProps {
  readonly "aria-invalid"?: "true"
  readonly className?: string
  readonly placeholder?: string
}

const CossCode = ({ slotProps, ...props }: ComponentProps<typeof CossOTPField> & { slotProps?: CossSlotProps }) => (
  <CossOTPField {...props}>
    {Array.from(
      { length: props.length },
      (_, index) => <CossOTPFieldInput aria-label={slotName(index, props.length)} key={index} {...slotProps} />
    )}
  </CossOTPField>
)

interface CodeOptions {
  readonly size?: OTPFieldSize
  readonly class?: string
  readonly slotClass?: string
  readonly slot?: Html.Attributes
  /** The field around the code, whose legend names it. */
  readonly field?: FieldParts
}

type CodeProps = Omit<OTPFieldProps, "value"> & { readonly value?: string }

const Code = (h: Html.H<never>, { value = "", ...props }: CodeProps, options: CodeOptions = {}) =>
  OTPField(h, {
    props: { ...props, value: Redacted.make(value), disabled: props.disabled ?? options.field?.disabled },
    onEmit: ignored,
    view: (otpField) =>
      OTPFieldRoot(h, otpField, { size: options.size, class: options.class, element: options.field?.group(h.div) })
        .attr("aria-label", options.field === undefined ? "Code" : undefined)
        .children(
          Array.from({ length: otpField.length }, (_, index) =>
            OTPFieldInput(h, otpField, { index, class: options.slotClass, element: options.field?.member(h.input) })
              .attrs(options.slot ?? {}))
        )
  })

const focusSlot = (index: number) => (body: HTMLElement) =>
  body.querySelectorAll<HTMLElement>("[data-slot=otp-field-input]")[index]!.focus()

const CossLabelled = (
  { children, label, ...props }: ComponentProps<typeof CossField> & { label: string; children: ReactNode }
) => (
  <CossField className="items-center" {...props}>
    <CossFieldLabel>{label}</CossFieldLabel>
    {children}
  </CossField>
)

describe("otp-field", () => {
  afterEach(() => page.viewport(1280, 800))

  for (const size of ["default", "lg"] as const) {
    for (const width of [1280, 480]) {
      it(`size ${size}, ${width}px wide`, async () => {
        await page.viewport(width, 800)
        const result = await parity({
          reference: <CossCode aria-label="Code" length={4} size={size} />,
          effect: (h) => Code(h, { length: 4 }, { size })
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  it("no size given", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" length={6} />,
      effect: (h) => Code(h, { length: 6 })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("partly filled", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("complete", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="1234" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "1234" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("masked", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} mask />,
      effect: (h) => Code(h, { length: 4, value: "12", mask: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("letters and numbers", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="A7C" length={4} validationType="alphanumeric" />,
      effect: (h) => Code(h, { length: 4, value: "A7C", validationType: "alphanumeric" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("no validation of its own, with a numeric keyboard", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" inputMode="numeric" length={4} validationType="none" />,
      effect: (h) => Code(h, { length: 4, inputMode: "numeric", validationType: "none" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="12" disabled length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12", disabled: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("read-only and required", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} readOnly required />,
      effect: (h) => Code(h, { length: 4, value: "12", readOnly: true, required: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a slot focused", async () => {
    const result = await parity({
      reference: <CossCode aria-label="Code" defaultValue="12" length={4} />,
      effect: (h) => Code(h, { length: 4, value: "12" }),
      interact: focusSlot(1)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const focused of [false, true]) {
    for (const theme of ["light", "dark"]) {
      it(`invalid${focused ? ", focused" : ""}, ${theme}`, async () => {
        const result = await parity({
          reference: (
            <div className={theme}>
              <CossCode aria-label="Code" length={4} slotProps={{ "aria-invalid": "true" }} />
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              Code(h, { length: 4 }, { slot: { "aria-invalid": "true" } })
            ),
          interact: focused ? focusSlot(0) : undefined
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  it("dark", async () => {
    const result = await parity({
      reference: (
        <div className="dark">
          <CossCode aria-label="Code" defaultValue="1" length={4} />
        </div>
      ),
      effect: (h) => h.div.class("dark").children(Code(h, { length: 4, value: "1" }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const state of ["focused", "disabled"] as const) {
    it(`dark, ${state}`, async () => {
      const disabled = state === "disabled"
      const result = await parity({
        reference: (
          <div className="dark">
            <CossCode aria-label="Code" defaultValue="12" disabled={disabled} length={4} size="lg" />
          </div>
        ),
        effect: (h) => h.div.class("dark").children(Code(h, { disabled, length: 4, value: "12" }, { size: "lg" })),
        interact: disabled ? undefined : focusSlot(1)
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a placeholder, and classes of its own", async () => {
    const slotClass = "placeholder:text-muted-foreground focus-visible:placeholder:text-transparent"
    const result = await parity({
      reference: (
        <CossCode
          aria-label="Code"
          className="gap-4"
          length={4}
          slotProps={{ className: slotClass, placeholder: "•" }}
        />
      ),
      effect: (h) => Code(h, { length: 4 }, { class: "gap-4", slot: { placeholder: "•" }, slotClass })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("two groups with a separator between them", async () => {
    const result = await parity({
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
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLegend(h, field, { class: "sr-only" }).children("Verification code"),
              OTPField(h, {
                props: { length: 6, value: Redacted.make("") },
                onEmit: ignored,
                view: (otpField) =>
                  OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
                    [0, 1, 2].map((index) => OTPFieldInput(h, otpField, { index, element: field.member(h.input) })),
                    OTPFieldSeparator(h),
                    [3, 4, 5].map((index) => OTPFieldInput(h, otpField, { index, element: field.member(h.input) }))
                  )
              })
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a separator with a class of its own, horizontal whatever its orientation", async () => {
    const result = await parity({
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a field with a description", async () => {
    const result = await parity({
      reference: (
        <CossLabelled label="Verification code">
          <CossCode length={4} />
          <CossFieldDescription>Enter the 4-digit code sent to your email.</CossFieldDescription>
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { described: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              // The label moves to the first slot when it is pressed. It is drawn as the legend's own text is.
              FieldLegend(h, field).children(h.label.attr("for", "code").children("Verification code")),
              Code(h, { id: "code", length: 4 }, { field }),
              FieldDescription(h, field).children("Enter the 4-digit code sent to your email.")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const state of ["focused", "left"]) {
    it(`in a field, ${state}`, async () => {
      const result = await parity({
        reference: (
          <CossLabelled label="Verification code">
            <CossCode length={4} />
          </CossLabelled>
        ),
        effect: (h) =>
          Field(h, {
            view: (field) =>
              FieldRoot(h, field, { class: "items-center" }).children(
                FieldLegend(h, field).children("Verification code"),
                Code(h, { length: 4 }, { field })
              )
          }),
        interact: async (body) => {
          focusSlot(0)(body)
          if (state === "left") await userEvent.tab()
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("in an invalid field with its error", async () => {
    const result = await parity({
      reference: (
        <CossLabelled invalid label="Verification code">
          <CossCode defaultValue="6543" length={4} />
          <CossFieldError match>Code must be 1234.</CossFieldError>
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              FieldLegend(h, field).children("Verification code"),
              Code(h, { length: 4, value: "6543" }, { field }),
              FieldError(h, field)?.children("Code must be 1234.")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("in a disabled field", async () => {
    const result = await parity({
      reference: (
        <CossLabelled disabled label="Verification code">
          <CossCode length={4} />
        </CossLabelled>
      ),
      effect: (h) =>
        Field(h, {
          props: { disabled: true },
          view: (field) =>
            FieldRoot(h, field, { class: "items-center" }).children(
              FieldLegend(h, field).children("Verification code"),
              Code(h, { length: 4 }, { field })
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
