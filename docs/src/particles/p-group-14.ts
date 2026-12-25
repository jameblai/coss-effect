import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Group, GroupSeparator } from "#ui/group"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NumberField, Select } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenCurrency: {},
  RequestedCloseCurrency: {},
  PickedCurrency: { currency: Schema.String },
  UpdatedAmount: { amount: Schema.NullOr(Schema.Number) }
})

const currencies = [
  { value: "$", label: "US Dollar" },
  { value: "€", label: "Euro" },
  { value: "£", label: "British Pound" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, currency: Schema.String, amount: Schema.NullOr(Schema.Number) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, currency: "$", amount: 10 }),
  update: {
    RequestedOpenCurrency: ($) => $.evolve({ open: true }),
    RequestedCloseCurrency: ($) => $.evolve({ open: false }),
    PickedCurrency: ($, { currency }) => $.evolve({ currency }),
    UpdatedAmount: ($, { amount }) => $.evolve({ amount })
  },
  view: (h, model) =>
    Group(h).attr("aria-label", "Payment amount").children(
      Select(h, {
        props: { ...selectDefaults, items: currencies, open: model.open, value: model.currency },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenCurrency(),
          RequestedClose: () => ParticleMessage.RequestedCloseCurrency(),
          Picked: ({ value }) => ParticleMessage.PickedCurrency({ currency: String(value) }),
          Settled: () => undefined
        },
        view: (select) =>
          Group(h).attr("aria-label", "Amount input").children(
            SelectTrigger(h, select, { class: "w-fit min-w-none" }).attr("aria-label", "Currency").children(
              SelectValue(h, select).children(model.currency)
            ),
            SelectPopup(h, select, { class: "min-w-48" }).children(
              currencies.map(({ label, value }) =>
                SelectItem(h, select, { value }).children(`${value} `, h.span.class("ms-1").children(label))
              )
            ),
            GroupSeparator(h),
            NumberField(h, {
              props: { value: model.amount },
              onEmit: {
                Updated: ({ value }) => ParticleMessage.UpdatedAmount({ amount: value }),
                Committed: () => undefined
              },
              view: (numberField) =>
                NumberFieldRoot(h, numberField, { class: "gap-0", group: true }).children(
                  NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Enter the amount")
                )
            })
          )
      }),
      Group(h).attr("aria-label", "Submit").children(
        Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Send").children(
          Icon(h, "arrow-right", [
            ["path", { d: "M5 12h14" }],
            ["path", { d: "m12 5 7 7-7 7" }]
          ])
        )
      )
    )
})
