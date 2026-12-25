import { cn } from "#lib/cn"
import type { ClassOption } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { CheckboxGroup } from "effect/ui/kit"

/** What a `CheckboxGroup`'s `view` closure receives. */
export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

/**
 * The column of a group's checkboxes. Give it a name, and each `Checkbox` in
 * it a `key` and a `props.value`:
 * `CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Frameworks").children(...)`.
 *
 * In a field, `field.group(CheckboxGroupRoot(h, checkboxGroup))` takes its
 * name from the `FieldLegend`: see `FieldItem`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  checkboxGroup: CheckboxGroupParts,
  options: ClassOption = {}
) => checkboxGroup.root(h.div.class(cn("flex flex-col items-start gap-3", options.class)))
