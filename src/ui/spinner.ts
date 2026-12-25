import { cn } from "#lib/cn"
import type { ClassOption } from "#lib/element"
import { LoaderCircleIcon } from "#lib/icons"
import type { Html } from "effect/ui/html"

/** A spinning loader icon, announced as "Loading". Size it with `class`: `Spinner(h, { class: "size-5" })`. */
export const Spinner = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  LoaderCircleIcon(h, { class: cn("animate-spin", options.class) }).attrs({
    "aria-hidden": undefined,
    "aria-label": "Loading",
    role: "status"
  })
