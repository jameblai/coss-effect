import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { Input as CossInput } from "@coss/ui/components/input"
import { Field, Fieldset } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

const billing = [
  {
    key: "company",
    label: "Company",
    placeholder: "Enter company name",
    description: "The name that will appear on invoices."
  },
  {
    key: "tax",
    label: "Tax ID",
    placeholder: "Enter tax identification number",
    description: "Your business tax identification number."
  }
] as const

const reference = (disabled: boolean) => (
  <CossFieldset className="flex w-full flex-col gap-6" disabled={disabled}>
    <CossFieldsetLegend>Billing Details</CossFieldsetLegend>
    {billing.map((item) => (
      <CossField key={item.key}>
        <CossFieldLabel>{item.label}</CossFieldLabel>
        <CossInput disabled={disabled} placeholder={item.placeholder} type="text" />
        <CossFieldDescription>{item.description}</CossFieldDescription>
      </CossField>
    ))}
  </CossFieldset>
)

describe("fieldset", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it.each(["light", "dark"])("billing details, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: reference(false),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-6" }).children(
              FieldsetLegend(h, fieldset).children("Billing Details"),
              billing.map((item) =>
                Field(h, {
                  key: item.key,
                  props: { described: true },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children(item.label),
                      Input(h, { element: field.control(h.input) }).attrs({
                        placeholder: item.placeholder,
                        type: "text"
                      }),
                      FieldDescription(h, field).children(item.description)
                    )
                })
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await parity({
      reference: reference(true),
      effect: (h) =>
        Fieldset(h, {
          props: { disabled: true },
          view: (fieldset) =>
            FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-6" }).children(
              FieldsetLegend(h, fieldset).children("Billing Details"),
              billing.map((item) =>
                Field(h, {
                  key: item.key,
                  props: { described: true },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children(item.label),
                      // The fieldset disables the field, and the field disables it.
                      Input(h, { element: field.control(h.input) }).attrs({
                        placeholder: item.placeholder,
                        type: "text"
                      }),
                      FieldDescription(h, field).children(item.description)
                    )
                })
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("no class, legend with a class", async () => {
    const result = await parity({
      reference: (
        <CossFieldset>
          <CossFieldsetLegend className="font-medium text-sm">Frameworks</CossFieldsetLegend>
        </CossFieldset>
      ),
      effect: (h) =>
        Fieldset(h, {
          props: {},
          view: (fieldset) =>
            FieldsetRoot(h, fieldset).children(
              FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Frameworks")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
