import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Fieldset } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `Fieldset`'s `view` closure receives. */
export type FieldsetParts = Component.Headless.Parts<typeof Fieldset>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The `<fieldset>` around several fields under one legend. It has no look of
 * its own: lay it out with `class`, `FieldsetRoot(h, fieldset, { class: "flex flex-col gap-6" })`.
 * One group of checkboxes or radios is a single `Field` with a `FieldLegend`
 * instead: see `FieldItem`.
 */
export const FieldsetRoot = <Msg>(h: Html.H<Msg>, fieldset: FieldsetParts, options: ClassOption = {}) =>
  fieldset.root(styled(h.fieldset, "fieldset", options.class))

/** The fieldset's name. Always draw it: the fieldset points at it. */
export const FieldsetLegend = <Msg>(h: Html.H<Msg>, fieldset: FieldsetParts, options: ClassOption = {}) =>
  fieldset.legend(styled(h.div, "fieldset-legend", "font-semibold text-foreground", options.class))
