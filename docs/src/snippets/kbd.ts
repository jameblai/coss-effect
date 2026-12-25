// #region import
import { Kbd, KbdGroup } from "#ui/kbd"
// #endregion
import type { Html } from "effect/ui/html"

export const singleKey = <Msg>(h: Html.H<Msg>) =>
  // #region single-key
  Kbd(h).children("K")
// #endregion

export const keyCombination = <Msg>(h: Html.H<Msg>) =>
  // #region key-combination
  KbdGroup(h).children(
    Kbd(h).children("⌘"),
    Kbd(h).children("K")
  )
// #endregion
