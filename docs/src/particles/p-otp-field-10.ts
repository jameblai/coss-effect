import { FieldDescription, FieldLegend, FieldRoot } from "#ui/field"
import { OTPFieldInput, OTPFieldRoot } from "#ui/otp-field"
import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, OTPField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({ UpdatedCode: { code: Schema.Redacted(Schema.String) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ code: Schema.Redacted(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ code: Redacted.make("") }),
  update: {
    UpdatedCode: ($, { code }) => $.evolve({ code })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        FieldRoot(h, field, { class: "items-center" }).children(
          FieldLegend(h, field).children(h.label.attr("for", "p-otp-field-10").children("Access code")),
          OTPField(h, {
            props: { id: "p-otp-field-10", value: model.code, length: 6, mask: true },
            onEmit: {
              Updated: ({ value }) => ParticleMessage.UpdatedCode({ code: value }),
              Completed: () => undefined,
              Rejected: () => undefined
            },
            view: (otpField) =>
              OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
                Array.from({ length: otpField.length }, (_, index) =>
                  OTPFieldInput(h, otpField, { element: field.member(h.input), index }))
              )
          }),
          FieldDescription(h, field).children(
            "Use ",
            h.code.class("font-mono text-foreground").children("mask"),
            " to obscure the code on shared screens."
          )
        )
    })
})
