import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, OTPField } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { Separator, type SeparatorOptions } from "#ui/separator"

/** What a kit `OTPField`'s `view` closure receives. */
export type OTPFieldParts = Component.Headless.Parts<typeof OTPField>

export type OTPFieldSize = "default" | "lg"

interface ClassOption {
  readonly class?: string | undefined
}

export interface OTPFieldRootOptions<Msg> extends ClassOption {
  /** Sizes every slot inside. `"default"` unless set. */
  readonly size?: OTPFieldSize | undefined
  /** The caller's `h.div`, to stack another part on it: `field.group(h.div)` in a field. */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
}

/**
 * The row of slots. Draw it in a kit `OTPField`'s `view`, with one
 * `OTPFieldInput` for each character:
 * `OTPFieldRoot(h, otpField).children(Array.from({ length: otpField.length }, (_, index) => OTPFieldInput(h, otpField, { index })))`.
 * Name it with an `aria-label`, or with a label whose `for` is the `id` in
 * the kit's props.
 *
 * In a field, a `FieldLegend` names it. A `<label>` in the legend, `for` the
 * `id` of the kit's props, moves to the first slot when it is pressed:
 *
 * ```ts
 * Field(h, {
 *   view: (field) =>
 *     FieldRoot(h, field).children(
 *       FieldLegend(h, field).children(h.label.attr("for", "code").children("Verification code")),
 *       OTPField(h, {
 *         props: { id: "code", length: 6, value: model.code, disabled: field.disabled },
 *         onEmit,
 *         view: (otpField) =>
 *           OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
 *             Array.from({ length: otpField.length }, (_, index) =>
 *               OTPFieldInput(h, otpField, { index, element: field.member(h.input) }))
 *           )
 *       })
 *     )
 * })
 * ```
 */
export const OTPFieldRoot = <Msg>(h: Html.H<Msg>, otpField: OTPFieldParts, options: OTPFieldRootOptions<Msg> = {}) =>
  otpField.root(
    styled(
      options.element ?? h.div,
      "otp-field",
      "flex items-center gap-2 has-disabled:opacity-64 has-disabled:**:data-[slot=otp-field-input]:shadow-none has-disabled:**:data-[slot=otp-field-input]:before:shadow-none!",
      options.class
    ).attr("data-size", options.size ?? "default")
  )

export interface OTPFieldInputOptions<Msg, R = never> extends ClassOption {
  /** The slot's place in the code, from 0. */
  readonly index: number
  /** The caller's `h.input`, such as `field.member(h.input)` in a field. `h.input` when left out. */
  readonly element?: InputElement<Msg, R> | undefined
}

/**
 * One slot, for one character. It takes its name from the root's and its
 * position, such as "Verification code 2 of 6".
 */
export const OTPFieldInput = <Msg, R = never>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: OTPFieldInputOptions<Msg, R>
) =>
  otpField.input({
    element: styled(
      (options.element ?? h.input) as InputElement<Msg, R>,
      "otp-field-input",
      "relative in-[[data-slot=otp-field][data-size=lg]]:size-10 size-9 min-w-0 rounded-lg border border-input bg-background not-dark:bg-clip-padding text-center in-[[data-slot=otp-field][data-size=lg]]:text-lg text-base text-foreground in-[[data-slot=otp-field][data-size=lg]]:leading-10 leading-9 shadow-xs/5 outline-none ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-focus-visible:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:z-10 focus-visible:border-ring focus-visible:shadow-none focus-visible:ring-[3px] focus-visible:ring-ring/24 aria-invalid:border-destructive/36 aria-invalid:shadow-none aria-invalid:focus-visible:border-destructive/64 aria-invalid:focus-visible:ring-destructive/16 sm:in-[[data-slot=otp-field][data-size=lg]]:size-9 sm:size-8 sm:in-[[data-slot=otp-field][data-size=lg]]:text-base sm:text-sm sm:in-[[data-slot=otp-field][data-size=lg]]:leading-9 sm:leading-8 dark:bg-input/32 dark:aria-invalid:focus-visible:ring-destructive/24 dark:not-focus-visible:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
      options.class
    ),
    index: options.index
  })

/** A short dash between two groups of slots. Always horizontal. */
export const OTPFieldSeparator = <Msg, R = never>(
  h: Html.H<Msg>,
  options: Omit<SeparatorOptions<Msg, R>, "props"> = {}
) =>
  Separator(h, {
    ...options,
    class: cn(
      "rounded-full bg-input data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-3",
      options.class
    )
  })
