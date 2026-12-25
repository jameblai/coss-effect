import { cn } from "#lib/cn"
import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { Separator } from "#ui/separator"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { OTPField } from "effect/ui/kit"

/** What an `OTPField`'s `view` closure receives. */
export type OTPFieldParts = Component.Headless.Parts<typeof OTPField>

export type OTPFieldSize = "default" | "lg"

/**
 * The row of slots, one `OTPFieldInput` for each character:
 * `OTPFieldRoot(h, otpField).children(Array.from({ length: otpField.length }, (_, index) => OTPFieldInput(h, otpField, { index })))`.
 *
 * Name it with an `aria-label`, or with a label whose `for` is the `id` in the
 * kit's props. In a field, a `FieldLegend` names it: pass
 * `element: field.group(h.div)` here and `field.member(h.input)` to each slot.
 */
export const OTPFieldRoot = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: ClassOption & ElementOption<E> & {
    /** Sizes every slot inside. */
    readonly size?: OTPFieldSize | undefined
  } = {}
): ReturnType<E["attr"]> =>
  otpField.root(
    styled(
      elementOr(options.element, h.div),
      "otp-field",
      "flex items-center gap-2 has-disabled:opacity-64 has-disabled:**:data-[slot=otp-field-input]:shadow-none has-disabled:**:data-[slot=otp-field-input]:before:shadow-none!",
      options.class
    ).attr("data-size", options.size ?? "default")
  )

/**
 * One slot, for one character. It takes its name from the root's and its
 * position, such as "Verification code 2 of 6".
 */
export const OTPFieldInput = <Msg, E extends Styleable<"input"> = Html.H<Msg>["input"]>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: ClassOption & ElementOption<E> & {
    /** The slot's place in the code, from 0. */
    readonly index: number
  }
): ReturnType<E["attr"]> =>
  otpField.input({
    element: styled(
      elementOr(options.element, h.input),
      "otp-field-input",
      "relative in-[[data-slot=otp-field][data-size=lg]]:size-10 size-9 min-w-0 rounded-lg border border-input bg-background not-dark:bg-clip-padding text-center in-[[data-slot=otp-field][data-size=lg]]:text-lg text-base text-foreground in-[[data-slot=otp-field][data-size=lg]]:leading-10 leading-9 shadow-xs/5 outline-none ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-focus-visible:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:z-10 focus-visible:border-ring focus-visible:shadow-none focus-visible:ring-[3px] focus-visible:ring-ring/24 aria-invalid:border-destructive/36 aria-invalid:shadow-none aria-invalid:focus-visible:border-destructive/64 aria-invalid:focus-visible:ring-destructive/16 sm:in-[[data-slot=otp-field][data-size=lg]]:size-9 sm:size-8 sm:in-[[data-slot=otp-field][data-size=lg]]:text-base sm:text-sm sm:in-[[data-slot=otp-field][data-size=lg]]:leading-9 sm:leading-8 dark:bg-input/32 dark:aria-invalid:focus-visible:ring-destructive/24 dark:not-focus-visible:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
      options.class
    ),
    index: options.index
  })

/** A short dash between two groups of slots. */
export const OTPFieldSeparator = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Separator(h, {
    class: cn(
      "rounded-full bg-input data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-3",
      options.class
    )
  })
