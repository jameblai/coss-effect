// #region import
import { SearchIcon } from "#lib/icons"
import { InputGroup, InputGroupAddon, InputGroupInput } from "#ui/input-group"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  InputGroup(h).children(
    InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
    InputGroupAddon(h).children(SearchIcon(h))
  )
// #endregion
