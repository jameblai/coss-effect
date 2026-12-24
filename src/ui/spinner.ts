import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { LoaderCircleIcon } from "#lib/icons"

/** A spinning loader icon, announced as "Loading". Size it with a class: `Spinner(h, { class: "size-5" })`. */
export const Spinner = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  LoaderCircleIcon(h, { class: cn("animate-spin", options.class) }).attrs({
    "aria-hidden": undefined,
    "aria-label": "Loading",
    role: "status"
  })
