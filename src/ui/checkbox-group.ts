import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { CheckboxGroup } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `CheckboxGroup`'s `view` closure receives. */
export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

export interface CheckboxGroupRootOptions<Msg> {
  readonly class?: string | undefined
  /** The caller's `h.div`, to stack another part on the group, such as a field's `focusWithin`. */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
}

/**
 * The `<div>` around the checkboxes of a kit `CheckboxGroup`, stacked. Draw
 * it in the group's `view`, name it, and put a `Checkbox` with a `key` and a
 * `props.value` in it for each member:
 * `CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Frameworks").children(...)`.
 *
 * In a field, draw it on `field.focusWithin` and each checkbox on
 * `field.member`, so the field knows when its group is focused and left:
 * `CheckboxGroupRoot(h, checkboxGroup, { element: field.focusWithin(h.div) })`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  checkboxGroup: CheckboxGroupParts,
  options: CheckboxGroupRootOptions<Msg> = {}
) => checkboxGroup.root(styled(options.element ?? h.div, undefined, "flex flex-col items-start gap-3", options.class))
