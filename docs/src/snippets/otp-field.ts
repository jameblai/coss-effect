// #region import
import { OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"
import { OTPField } from "effect/ui/kit"
// #endregion
import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ UpdatedCode: { code: Schema.Redacted(Schema.String) } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ code: Schema.Redacted(Schema.String) }),
  message: Message
}).make({
  init: () => ({ code: Redacted.make("") }),
  // #region update
  update: {
    UpdatedCode: ($, { code }) => $.evolve({ code })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    OTPField(h, {
      props: { value: model.code, length: 6 },
      onEmit: {
        Updated: ({ value }) => Message.UpdatedCode({ code: value }),
        Completed: () => undefined,
        Rejected: () => undefined
      },
      view: (otpField) =>
        OTPFieldRoot(h, otpField).attr("aria-label", "Verification code").children(
          OTPFieldInput(h, otpField, { index: 0 }),
          OTPFieldInput(h, otpField, { index: 1 }),
          OTPFieldInput(h, otpField, { index: 2 }),
          OTPFieldSeparator(h),
          OTPFieldInput(h, otpField, { index: 3 }),
          OTPFieldInput(h, otpField, { index: 4 }),
          OTPFieldInput(h, otpField, { index: 5 })
        )
    })
  // #endregion
})
