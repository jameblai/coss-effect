import { type ClassOption, type ElementOption, styled } from "#lib/element"
import type { Html } from "effect/ui/html"
import { Separator as KitSeparator, type SeparatorElement, type SeparatorProps } from "effect/ui/kit"

const base =
  "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch"

export interface SeparatorOptions<Msg, R = never> extends ClassOption, ElementOption<SeparatorElement<Msg, R>> {
  readonly props?: SeparatorProps | undefined
}

/**
 * A thin rule between sections: `Separator(h)`. A vertical one,
 * `Separator(h, { props: { orientation: "vertical" } })`, takes the height of
 * the row it sits in.
 */
export const Separator = <Msg, R = never>(h: Html.H<Msg>, options: SeparatorOptions<Msg, R> = {}) =>
  styled(
    KitSeparator<Msg, R>(h, { element: options.element, props: options.props }),
    "separator",
    base,
    options.class
  )
