import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { CheckboxGroup } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `CheckboxGroup`'s `view` closure receives. */
export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

export interface CheckboxGroupRootOptions {
  readonly class?: string | undefined
}

/**
 * The `<div>` around the checkboxes of a kit `CheckboxGroup`, stacked. Draw
 * it in the group's `view`, name it, and put a `Checkbox` with a `key` and a
 * `props.value` in it for each member:
 * `CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Frameworks").children(...)`.
 *
 * In a field, put `field.focusWithin` on it and draw each checkbox on
 * `field.member`, so the field knows when its group is focused and left:
 * `field.focusWithin(CheckboxGroupRoot(h, checkboxGroup)).children(...)`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  checkboxGroup: CheckboxGroupParts,
  options: CheckboxGroupRootOptions = {}
) => checkboxGroup.root(styled(h.div, undefined, "flex flex-col items-start gap-3", options.class))
