import { Effect, Stream } from "effect"
import { Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { Input, type InputOptions } from "#ui/input"
import { Textarea, type TextareaElement, type TextareaOptions } from "#ui/textarea"

interface ClassOption {
  readonly class?: string | undefined
}

// A popup drawn in the addon stands inside it, as a `[popover]`: its icons are not the addon's.
const addonBase =
  "flex h-auto cursor-text select-none items-center justify-center gap-2 [&>kbd]:rounded-[calc(var(--radius)-5px)] in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4.5 sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4 [&_svg:not(:where(&_[popover]_*))]:-mx-0.5 not-has-[button]:**:[svg:not([class*='opacity-'])]:opacity-80"

const addonAligns = {
  "block-end":
    "order-last w-full justify-start px-[calc(--spacing(3)-1px)] pb-[calc(--spacing(3)-1px)] [.border-t]:pt-[calc(--spacing(3)-1px)] [[data-size=sm]+&]:px-[calc(--spacing(2.5)-1px)]",
  "block-start":
    "order-first w-full justify-start px-[calc(--spacing(3)-1px)] pt-[calc(--spacing(3)-1px)] [.border-b]:pb-[calc(--spacing(3)-1px)] [[data-size=sm]+&]:px-[calc(--spacing(2.5)-1px)]",
  "inline-end":
    "order-last pe-[calc(--spacing(3)-1px)] has-[>:last-child[data-slot=badge]]:-me-1.5 has-[>button]:-me-2 has-[>kbd:last-child]:me-[-0.35rem] [[data-size=sm]+&]:pe-[calc(--spacing(2.5)-1px)]",
  "inline-start":
    "order-first ps-[calc(--spacing(3)-1px)] has-[>:last-child[data-slot=badge]]:-ms-1.5 has-[>button]:-ms-2 has-[>kbd:last-child]:ms-[-0.35rem] [[data-size=sm]+&]:ps-[calc(--spacing(2.5)-1px)]"
} as const

export type InputGroupAddonAlign = keyof typeof addonAligns

const inputGroupAddonVariants = (
  options: ClassOption & { readonly align?: InputGroupAddonAlign | undefined } = {}
): string => cn(addonBase, addonAligns[options.align ?? "inline-start"], options.class)

/**
 * A frame that holds an `InputGroupInput` or an `InputGroupTextarea` with
 * addons beside, above or below it: icons, text, buttons, keys.
 * `InputGroup(h).children(InputGroupInput(h).attr("aria-label", "Search"), InputGroupAddon(h).children(SearchIcon(h)))`.
 *
 * Its looks go by its direct children, so the input and the addons sit
 * straight in it, with no element around them. To put a popup beside them,
 * call its component around the group and return the group from the view:
 * `Menu(h, { ..., view: (menu) => InputGroup(h).children(...) })`.
 */
export const InputGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.div,
    "input-group",
    "relative inline-flex w-full min-w-0 items-center rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-[input:disabled,textarea:disabled]:not-has-[input:focus-visible,textarea:focus-visible]:not-has-[input[aria-invalid],textarea[aria-invalid]]:before:shadow-[0_1px_--theme(--color-black/4%)] has-[input:focus-visible,textarea:focus-visible]:has-[input[aria-invalid],textarea[aria-invalid]]:border-destructive/64 has-[input:focus-visible,textarea:focus-visible]:has-[input[aria-invalid],textarea[aria-invalid]]:ring-destructive/16 has-[textarea]:h-auto has-data-[align=block-end]:h-auto has-data-[align=block-start]:h-auto has-data-[align=block-end]:flex-col has-data-[align=block-start]:flex-col has-[input:focus-visible,textarea:focus-visible]:border-ring has-[input[aria-invalid],textarea[aria-invalid]]:border-destructive/36 has-autofill:bg-foreground/4 has-[input:disabled,textarea:disabled]:opacity-64 has-[input:disabled,textarea:disabled,input:focus-visible,textarea:focus-visible,input[aria-invalid],textarea[aria-invalid]]:shadow-none has-[input:focus-visible,textarea:focus-visible]:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-[input[aria-invalid],textarea[aria-invalid]]:ring-destructive/24 dark:not-has-[input:disabled,textarea:disabled]:not-has-[input:focus-visible,textarea:focus-visible]:not-has-[input[aria-invalid],textarea[aria-invalid]]:before:shadow-[0_-1px_--theme(--color-white/6%)] has-data-[align=inline-start]:**:[[data-size=sm]_input]:ps-1.5 has-data-[align=inline-end]:**:[[data-size=sm]_input]:pe-1.5 *:[[data-slot=input-control],[data-slot=textarea-control]]:contents *:[[data-slot=input-control],[data-slot=textarea-control]]:before:hidden has-[[data-align=block-start],[data-align=block-end]]:**:[input]:h-auto has-data-[align=inline-start]:**:[input]:ps-2 has-data-[align=inline-end]:**:[input]:pe-2 has-data-[align=block-end]:**:[input]:pt-1.5 has-data-[align=block-start]:**:[input]:pb-1.5 **:[textarea]:min-h-20.5 **:[textarea]:resize-none **:[textarea]:py-[calc(--spacing(3)-1px)] **:[textarea]:max-sm:min-h-23.5 **:[textarea_button]:rounded-[calc(var(--radius-md)-1px)]",
    options.class
  ).attr("role", "group")

const interactive =
  "button, a, input, select, textarea, [role='button'], [role='combobox'], [role='listbox'], [data-slot='select-trigger']"

/**
 * A press on an addon's text or icon focuses the group's input, as a press
 * on the input would. A press on a button or another control inside the
 * addon is left alone.
 */
const FocusInputOnAddonPress = Mount.makeStream(
  "InputGroupAddon.focusInputOnPress",
  {},
  (addon: HTMLElement) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const listener = (event: MouseEvent) => {
            const target = event.target as Element
            if (target.closest(interactive)) return
            // A popup drawn in the addon is shown over the page, not in the addon.
            const popup = target.closest(":popover-open")
            if (popup !== null && addon.contains(popup)) return
            event.preventDefault()
            const parent = addon.parentElement
            const input = parent?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")
            if (input && !parent?.querySelector("input:focus, textarea:focus")) input.focus()
          }
          addon.addEventListener("mousedown", listener)
          return listener
        }),
        (listener) => Effect.sync(() => addon.removeEventListener("mousedown", listener))
      )
    )
)

/**
 * What sits beside the input: an icon, an `InputGroupText`, a `Button` or a
 * `Kbd`. `align` places it at the start or end of the line (`inline-*`), or
 * above or below the control (`block-*`). Pressing its text focuses the input.
 *
 * Its margins go by its direct children: a button in it sits closer to the
 * edge, one inside another element doesn't. So for a button that opens a
 * tooltip, a menu or another popup, don't wrap the two in an element. Call
 * the popup's component around the addon and return the addon from its view:
 *
 * ```ts
 * Tooltip(h, {
 *   props: { ...tooltipDefaults, open: model.open },
 *   onEmit,
 *   view: (tooltip) =>
 *     InputGroupAddon(h, { align: "inline-end" }).children(
 *       Button(h, { element: TooltipTrigger(h, tooltip), size: "icon-xs", variant: "ghost" })
 *         .attr("aria-label", "Copy")
 *         .children(CopyIcon(h)),
 *       TooltipPopup(h, tooltip).children("Copy to clipboard")
 *     )
 * })
 * ```
 *
 * A popup that holds an input, and one with no trigger in the addon, go
 * outside the `InputGroup`, whose frame would show that input's focus and
 * errors as its own:
 * `view: (popover) => h.div.children(InputGroup(h).children(...), PopoverPopup(h, popover)?.children(...))`.
 */
export const InputGroupAddon = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly align?: InputGroupAddonAlign | undefined } = {}
) =>
  styled(h.div, "input-group-addon", inputGroupAddonVariants(options))
    .attr("data-align", options.align ?? "inline-start")
    .onMount(FocusInputOnAddonPress())

/** Muted text in an addon, such as a protocol, a domain or a unit. */
export const InputGroupText = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.span,
    undefined,
    "flex items-center gap-2 truncate text-muted-foreground in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4.5 sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5",
    options.class
  )

/** The input of an `InputGroup`: an `Input` without its own frame. Takes `Input`'s options. */
export const InputGroupInput = <Msg, R = never>(
  h: Html.H<Msg>,
  options: InputOptions<Msg, R> = {}
): InputElement<Msg, R> => Input(h, { ...options, unstyled: options.unstyled ?? true })

/** The textarea of an `InputGroup`: a `Textarea` without its own frame. Takes `Textarea`'s options. */
export const InputGroupTextarea = <Msg, R = never>(
  h: Html.H<Msg>,
  options: TextareaOptions<Msg, R> = {}
): TextareaElement<Msg, R> => Textarea(h, { ...options, unstyled: options.unstyled ?? true })
