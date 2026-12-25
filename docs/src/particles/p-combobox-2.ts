import { ComboboxInput } from "#ui/combobox"
import type { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Combobox(h, {
    props: {
      open: false,
      value: "orange",
      inputValue: "Orange",
      items: [{ label: "Orange", value: "orange" }],
      disabled: true
    },
    onEmit: () => undefined,
    view: (combobox) =>
      ComboboxInput(h, combobox).attrs({ "aria-label": "Select an item", placeholder: "Select an item…" })
  })
