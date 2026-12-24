import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { CheckboxGroup } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What a kit `CheckboxGroup`'s `view` closure receives. */
export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

/**
 * The `<div>` around the checkboxes of a kit `CheckboxGroup`, stacked. Draw
 * it in the group's `view`, name it, and put a `Checkbox` with a `key` and a
 * `props.value` in it for each member:
 * `CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Frameworks").children(...)`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  checkboxGroup: CheckboxGroupParts,
  options: { readonly class?: string | undefined } = {}
) => checkboxGroup.root(h.div.class(cn("flex flex-col items-start gap-3", options.class)))
