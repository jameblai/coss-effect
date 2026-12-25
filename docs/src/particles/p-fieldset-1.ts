import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"
import type { Html } from "effect/ui/html"
import { Field, Fieldset } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Fieldset(h, {
    view: (fieldset) =>
      FieldsetRoot(h, fieldset, { class: "flex w-full flex-col gap-6" }).children(
        FieldsetLegend(h, fieldset).children("Billing Details"),
        Field(h, {
          key: "company",
          props: { described: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Company"),
              Input(h, { element: field.control(h.input) }).attrs({ placeholder: "Enter company name", type: "text" }),
              FieldDescription(h, field).children("The name that will appear on invoices.")
            )
        }),
        Field(h, {
          key: "tax-id",
          props: { described: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Tax ID"),
              Input(h, { element: field.control(h.input) }).attrs({
                placeholder: "Enter tax identification number",
                type: "text"
              }),
              FieldDescription(h, field).children("Your business tax identification number.")
            )
        })
      )
  })
