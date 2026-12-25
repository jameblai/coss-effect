// #region import
import { ComboboxTrigger, ComboboxValue } from "#ui/combobox"
import { SelectButton } from "#ui/select"
// #endregion
import type { ComboboxParts } from "#ui/combobox"
import type { Html } from "effect/ui/html"

export const comboboxButton = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts) =>
  // #region usage
  SelectButton(h, { element: ComboboxTrigger(h, combobox).attr("aria-label", "Fruit") }).children(
    ComboboxValue(h, combobox)
  )
// #endregion
