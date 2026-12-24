import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Form } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `Form`'s `view` closure receives. */
export type FormParts = Component.Headless.Parts<typeof Form>

export interface FormRootOptions<Msg> {
  readonly class?: string | undefined
  /** The caller's `h.form`, to stack another part on it. `h.form` when left out. */
  readonly element?: ReturnType<Html.H<Msg>["form"]["attr"]> | undefined
}

/**
 * The `<form>`. It has no look of its own: lay it out with `class`,
 * `FormRoot(h, form, { class: "flex flex-col gap-4" }).children(...)`.
 * After a submit it focuses the first invalid control.
 *
 * It doesn't validate. The kit's `Submitted` event says when to check the
 * values, yours or a server's. Pass each field its outcome as `invalid`, and
 * draw the message in its `FieldError`.
 */
export const FormRoot = <Msg>(h: Html.H<Msg>, form: FormParts, options: FormRootOptions<Msg> = {}) =>
  form.root(styled(options.element ?? h.form, "form", options.class))
