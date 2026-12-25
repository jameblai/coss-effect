import { FieldDescription, FieldError, FieldLegend, FieldRoot } from "#ui/field"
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
  view: (h, model) => {
    const code = Redacted.value(model.code)
    const verified = code === "123456"
    const invalid = code.length === 6 && !verified
    return Field(h, {
      props: { described: !invalid, invalid },
      view: (field) =>
        FieldRoot(h, field, { class: "items-center" }).children(
          FieldLegend(h, field).children(h.label.attr("for", "p-otp-field-7").children("Verification code")),
          OTPField(h, {
            props: { id: "p-otp-field-7", value: model.code, length: 6 },
            onEmit: {
              Updated: ({ value }) => ParticleMessage.UpdatedCode({ code: value }),
              Completed: () => undefined,
              Rejected: () => undefined
            },
            view: (otpField) =>
              OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
                Array.from(
                  { length: otpField.length },
                  (_, index) => OTPFieldInput(h, otpField, { element: field.member(h.input), index })
                )
              )
          }),
          FieldError(h, field)?.children("Code must be 123456.") ??
            FieldDescription(h, field).children(verified ? "Code verified." : "Enter `123456` to pass validation.")
        )
    })
  }
})
