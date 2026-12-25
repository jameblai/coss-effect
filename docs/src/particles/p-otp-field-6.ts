import { FieldDescription, FieldLegend, FieldRoot } from "#ui/field"
import { OTPFieldInput, OTPFieldRoot } from "#ui/otp-field"
import { Effect, Redacted, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, OTPField } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedCode: { code: Schema.Redacted(Schema.String) },
  FocusedSlot: { index: Schema.Number },
  EndedFlash: {}
})

// A new flash starts the time again.
const EndFlash = Command.make(
  "EndFlash",
  { mode: "switch" },
  () => Effect.succeed(ParticleMessage.EndedFlash()).pipe(Effect.delay("400 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    code: Schema.Redacted(Schema.String),
    focused: Schema.Number,
    flashing: Schema.Boolean,
    status: Schema.String
  }),
  message: ParticleMessage
}).make({
  init: () => ({ code: Redacted.make(""), focused: 0, flashing: false, status: "" }),
  update: {
    UpdatedCode: ($, { code }) => {
      const entered = Redacted.value(code)
      const accepted = entered.replace(/[^0-3]/g, "")
      if (accepted === entered) return $.evolve({ code, flashing: false, status: "" })
      return $.evolve({
        // A refused character doesn't take the place of the one in its slot.
        code: accepted.length < Redacted.value($.model.code).length ? $.model.code : Redacted.make(accepted),
        flashing: true,
        status: "Unsupported characters were ignored."
      }).run(EndFlash.make())
    },
    FocusedSlot: ($, { index }) => $.evolve({ focused: index }),
    EndedFlash: ($) => $.evolve({ flashing: false })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        FieldRoot(h, field, { class: "items-center" }).children(
          FieldLegend(h, field).children(h.label.attr("for", "p-otp-field-6").children("Tier code")),
          OTPField(h, {
            props: { id: "p-otp-field-6", value: model.code, length: 6, inputMode: "numeric", validationType: "none" },
            onEmit: {
              Updated: ({ value }) => ParticleMessage.UpdatedCode({ code: value }),
              Completed: () => undefined,
              Rejected: () => undefined
            },
            view: (otpField) =>
              OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
                Array.from({ length: otpField.length }, (_, index) =>
                  OTPFieldInput(h, otpField, { element: field.member(h.input), index })
                    .attr("aria-invalid", model.flashing && model.focused === index ? "true" : undefined)
                    .on("focus", ParticleMessage.FocusedSlot({ index })))
              )
          }),
          FieldDescription(h, field).children("Digits 0-3 only."),
          h.span.class("sr-only").attr("aria-live", "polite").children(model.status)
        )
    })
})
