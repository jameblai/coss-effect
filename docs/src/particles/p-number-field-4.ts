import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot
} from "#ui/number-field"
import type { Html } from "effect/ui/html"
import { NumberField } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  NumberField(h, {
    props: { value: 42, disabled: true },
    onEmit: { Updated: () => undefined, Committed: () => undefined },
    view: (numberField) =>
      NumberFieldRoot(h, numberField).children(
        NumberFieldGroup(h, numberField).children(
          NumberFieldDecrement(h, numberField),
          NumberFieldInput(h, numberField).attr("aria-label", "Quantity"),
          NumberFieldIncrement(h, numberField)
        )
      )
  })
