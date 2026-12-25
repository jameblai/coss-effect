import { OTPFieldInput, OTPFieldRoot } from "#ui/otp-field"
import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { OTPField } from "effect/ui/kit"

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
    OTPField(h, {
      props: { value: model.code, length: 4 },
      onEmit: {
        Updated: ({ value }) => ParticleMessage.UpdatedCode({ code: value }),
        Completed: () => undefined,
        Rejected: () => undefined
      },
      view: (otpField) =>
        OTPFieldRoot(h, otpField, { size: "lg" }).attr("aria-label", "One-time password").children(
          Array.from({ length: otpField.length }, (_, index) => OTPFieldInput(h, otpField, { index }))
        )
    })
})
