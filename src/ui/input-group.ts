import { cn } from "#lib/cn"
import { type ClassOption, styled } from "#lib/element"
import { Input, type InputOptions } from "#ui/input"
import { Textarea, type TextareaOptions } from "#ui/textarea"
import { Effect } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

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

/**
 * A frame that holds an `InputGroupInput` or an `InputGroupTextarea` with
 * addons beside, above or below it:
 * `InputGroup(h).children(InputGroupInput(h).attr("aria-label", "Search"), InputGroupAddon(h).children(SearchIcon(h)))`.
 *
 * The input and the addons have to be its own children, with no element around
 * them. A popup that holds an input goes outside the group, whose frame would
 * show that input's focus and errors as its own.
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

const FocusInputOnPress = Mount.make("FocusInputOnPress", {}, (addon: HTMLElement) => {
  const onMouseDown = (event: MouseEvent) => {
    const target = event.target
    if (!(target instanceof Element) || target.closest(interactive) !== null) return
    // A popup drawn in the addon is shown over the page, not in the addon.
    const popup = target.closest(":popover-open")
    if (popup !== null && addon.contains(popup)) return
    event.preventDefault()
    const group = addon.parentElement
    const input = group?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")
    if (group?.querySelector("input:focus, textarea:focus") === null) input?.focus()
  }
  return Effect.acquireRelease(
    Effect.sync(() => addon.addEventListener("mousedown", onMouseDown)),
    () => Effect.sync(() => addon.removeEventListener("mousedown", onMouseDown))
  ).pipe(Effect.as(Component.noop))
})

/**
 * What sits at the start or the end of the input's line (`inline-*`), or above
 * or below it (`block-*`): an icon, an `InputGroupText`, a `Button`, a `Kbd`.
 * A press on its text or icon focuses the input.
 *
 * A button has to be its own child to sit close to the edge. For one that opens
 * a popup, call the kit component around the addon and return the addon from
 * its `view`, with the trigger and the popup both in it.
 */
export const InputGroupAddon = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly align?: InputGroupAddonAlign | undefined } = {}
) => {
  const align = options.align ?? "inline-start"
  return styled(
    h.div,
    "input-group-addon",
    // A popup drawn in the addon stands inside it, as a `[popover]`: its icons are not the addon's.
    "flex h-auto cursor-text select-none items-center justify-center gap-2 [&>kbd]:rounded-[calc(var(--radius)-5px)] in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4.5 sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-']):not(:where(&_[popover]_*))]:size-4 [&_svg:not(:where(&_[popover]_*))]:-mx-0.5 not-has-[button]:**:[svg:not([class*='opacity-'])]:opacity-80",
    addonAligns[align],
    options.class
  )
    .attr("data-align", align)
    .onMount(FocusInputOnPress())
}

/** Muted text in an addon, such as a protocol, a domain or a unit. */
export const InputGroupText = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn(
    "flex items-center gap-2 truncate text-muted-foreground in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4.5 sm:in-[[data-slot=input-group]:has([data-slot=input-control],[data-slot=textarea-control])]:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5",
    options.class
  ))

/** The input of an `InputGroup`: an `Input` without a frame of its own. */
export const InputGroupInput = <Msg, R = never>(h: Html.H<Msg>, options: InputOptions<Msg, R> = {}) =>
  Input(h, { ...options, unstyled: options.unstyled ?? true })

/** The textarea of an `InputGroup`: a `Textarea` without a frame of its own. */
export const InputGroupTextarea = <Msg, R = never>(h: Html.H<Msg>, options: TextareaOptions<Msg, R> = {}) =>
  Textarea(h, { ...options, unstyled: options.unstyled ?? true })
