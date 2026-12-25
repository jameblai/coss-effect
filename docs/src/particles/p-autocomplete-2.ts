import { AutocompleteInput } from "#ui/autocomplete"
import type { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Autocomplete(h, {
    props: { open: false, value: "", items: [], disabled: true },
    onEmit: () => undefined,
    view: (autocomplete) =>
      AutocompleteInput(h, autocomplete).attrs({ "aria-label": "Search items", placeholder: "Search items…" })
  })
