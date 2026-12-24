import { Redacted } from "effect"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, OTPField } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { Separator, type SeparatorOptions } from "#ui/separator"

/** What a kit `OTPField`'s `view` closure receives. */
export type OTPFieldParts = Component.Headless.Parts<typeof OTPField>

export type OTPFieldSize = "default" | "lg"

interface ClassOption {
  readonly class?: string | undefined
}

/** The plain builder of `h.div`. */
type DivOf<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

export interface OTPFieldRootOptions<E> extends ClassOption {
  /** Sizes every slot inside. `"default"` unless set. */
  readonly size?: OTPFieldSize | undefined
  /**
   * The caller's element, to draw another tag or stack another part on it.
   * `h.div` when left out. In a field with a `FieldLabel`,
   * `field.focusWithin(h.div)`. Only in a field named by a `field.legend`
   * instead, `field.group(h.div)`: the group points at the legend's id.
   */
  readonly element?: E | undefined
}

/**
 * The row of slots. Draw it in a kit `OTPField`'s `view`, with one
 * `OTPFieldInput` for each character:
 * `OTPFieldRoot(h, otpField).children(Array.from({ length: otpField.length }, (_, index) => OTPFieldInput(h, otpField, { index })))`.
 * Name it with an `aria-label`, or with a label whose `for` is the `id` in
 * the kit's props.
 *
 * In a field, give the field and the code the same `id`, so the label names
 * the first slot and a press on it lands there. Draw the root on
 * `field.focusWithin`, so the field knows when a slot has focus and when the
 * code was left:
 *
 * ```ts
 * Field(h, {
 *   props: { id: "code" },
 *   view: (field) =>
 *     FieldRoot(h, field).children(
 *       FieldLabel(h, field).children("Verification code"),
 *       OTPField(h, {
 *         props: { id: "code", length: 6, value: model.code, disabled: field.disabled },
 *         onEmit,
 *         view: (otpField) =>
 *           OTPFieldRoot(h, otpField, { element: field.focusWithin(h.div) }).children(
 *             Array.from({ length: otpField.length }, (_, index) =>
 *               OTPFieldInput(h, otpField, { index, element: field.member(h.input) }))
 *           )
 *       })
 *     )
 * })
 * ```
 */
export const OTPFieldRoot = <Msg, E extends Styleable = DivOf<Msg>>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: OTPFieldRootOptions<E> = {}
): ReturnType<E["attr"]> => {
  const root = styled(
    options.element ?? h.div,
    "otp-field",
    "flex items-center gap-2 has-disabled:opacity-64 has-disabled:**:data-[slot=otp-field-input]:shadow-none has-disabled:**:data-[slot=otp-field-input]:before:shadow-none!",
    options.class
  ) as DivOf<Msg>
  return otpField.root(root.attr("data-size", options.size ?? "default")) as ReturnType<E["attr"]>
}

export interface OTPFieldInputOptions<Msg, R = never> extends ClassOption {
  /** The slot's place in the code, from 0. */
  readonly index: number
  /** The caller's `h.input`, such as `field.member(h.input)` in a field. `h.input` when left out. */
  readonly element?: InputElement<Msg, R> | undefined
}

/** The character a slot shows. The markup holds it, as an input's served value does. */
const characterAt = (otpField: OTPFieldParts, index: number): string =>
  Array.from(Redacted.value(otpField.value))[index] ?? ""

/**
 * One slot, for one character. A slot takes its name from the field's and its
 * position. For a name of its own, chain `.attr("aria-label", "Character 2 of 6")`
 * on every slot but the first, which the field's label names.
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
    ).attrs({ "data-length": String(otpField.length), value: characterAt(otpField, options.index) }),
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
