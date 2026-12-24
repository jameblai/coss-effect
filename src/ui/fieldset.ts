import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Fieldset } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `Fieldset`'s `view` closure receives. */
export type FieldsetParts = Component.Headless.Parts<typeof Fieldset>

type Styleable = Parameters<typeof styled>[0]

interface PartOptions<E> {
  readonly class?: string | undefined
  /** The caller's element, to stack the part on another one. */
  readonly element?: E | undefined
}

/**
 * The `<fieldset>` around several fields under one legend. It has no look of
 * its own: lay it out with `class`, `FieldsetRoot(h, fieldset, { class: "flex flex-col gap-6" })`.
 * One field drawn as a fieldset is `FieldRoot(h, field, { element: fieldset.root(h.fieldset) })`.
 */
export const FieldsetRoot = <Msg>(
  h: Html.H<Msg>,
  fieldset: FieldsetParts,
  options: PartOptions<ReturnType<Html.H<Msg>["fieldset"]["attr"]>> = {}
) => fieldset.root(styled(options.element ?? h.fieldset, "fieldset", options.class))

/** The fieldset's name, a `<div>` unless `element` is another tag. Always draw it: the fieldset points at it. */
export const FieldsetLegend = <Msg, E extends Styleable = ReturnType<Html.H<Msg>["div"]["attr"]>>(
  h: Html.H<Msg>,
  fieldset: FieldsetParts,
  options: PartOptions<E> = {}
): ReturnType<E["attr"]> =>
  fieldset.legend(
    styled(options.element ?? h.div, "fieldset-legend", "font-semibold text-foreground", options.class) as E
  )
