import { Separator as KitSeparator, type SeparatorElement, type SeparatorProps } from "effect/ui/kit"
import { styled } from "#lib/element"

const base =
  "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch"

export interface SeparatorOptions<Msg, R = never> {
  readonly class?: string | undefined
  /** `orientation`: `"horizontal"` unless set. A vertical one stretches to the height of its row. */
  readonly props?: SeparatorProps | undefined
  /** The caller's `h.div`, to stack a part on it. */
  readonly element?: SeparatorElement<Msg, R> | undefined
}

/**
 * A thin rule between sections. Horizontal unless
 * `Separator(h, { props: { orientation: "vertical" } })`.
 */
export const Separator = <Msg, R = never>(
  h: { readonly div: SeparatorElement<Msg> },
  options: SeparatorOptions<Msg, R> = {}
): SeparatorElement<Msg, R> =>
  KitSeparator<Msg, R>(h, {
    element: styled(options.element ?? (h.div as SeparatorElement<Msg, R>), "separator", base, options.class),
    props: { orientation: options.props?.orientation ?? "horizontal" }
  })
