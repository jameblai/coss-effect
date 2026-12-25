import { SelectTrigger, SelectValue } from "#ui/select"
import type { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Select(h, {
    props: {
      open: false,
      items: [{ label: "Next.js", value: "next" }],
      placeholder: "Select framework",
      disabled: true
    },
    onEmit: () => undefined,
    view: (select) => SelectTrigger(h, select).attr("aria-label", "Select framework").children(SelectValue(h, select))
  })
