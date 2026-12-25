import { type ClassOption, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Form } from "effect/ui/kit"

/** What a `Form`'s `view` closure receives. */
export type FormParts = Component.Headless.Parts<typeof Form>

/**
 * The `<form>`. It has no look of its own: lay it out with `class`,
 * `FormRoot(h, form, { class: "flex flex-col gap-4" }).children(...)`.
 *
 * It doesn't validate. Check the values when the form emits `Submitted` and
 * pass each field its outcome as `invalid`: the first invalid control then
 * takes the focus.
 */
export const FormRoot = <Msg>(h: Html.H<Msg>, form: FormParts, options: ClassOption = {}) =>
  form.root(styled(h.form, "form", options.class))
