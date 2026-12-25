// #region import
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Fieldset } from "effect/ui/kit"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Fieldset(h, {
    view: (fieldset) =>
      FieldsetRoot(h, fieldset).children(
        FieldsetLegend(h, fieldset).children("Fieldset legend")
      )
  })
// #endregion
