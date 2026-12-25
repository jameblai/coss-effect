// #region import
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea
} from "#ui/number-field"
import { NumberField } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ UpdatedQuantity: { quantity: Schema.NullOr(Schema.Number) } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ quantity: Schema.NullOr(Schema.Number) }),
  message: Message
}).make({
  init: () => ({ quantity: 0 }),
  // #region update
  update: {
    UpdatedQuantity: ($, { quantity }) => $.evolve({ quantity })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    NumberField(h, {
      props: { value: model.quantity },
      onEmit: {
        Updated: ({ value }) => Message.UpdatedQuantity({ quantity: value }),
        Committed: () => undefined
      },
      view: (numberField) =>
        NumberFieldRoot(h, numberField).children(
          NumberFieldScrubArea(h, numberField, { label: "Quantity", for: "quantity" }),
          NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField, { element: h.input.id("quantity") }),
            NumberFieldIncrement(h, numberField)
          )
        )
    })
  // #endregion
})
