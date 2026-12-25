import { OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"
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
      props: { value: model.code, length: 6 },
      onEmit: {
        Updated: ({ value }) => ParticleMessage.UpdatedCode({ code: value }),
        Completed: () => undefined,
        Rejected: () => undefined
      },
      view: (otpField) =>
        OTPFieldRoot(h, otpField).attr("aria-label", "Verification code").children(
          [0, 1, 2].map((index) => OTPFieldInput(h, otpField, { index })),
          OTPFieldSeparator(h),
          [3, 4, 5].map((index) => OTPFieldInput(h, otpField, { index }))
        )
    })
})
