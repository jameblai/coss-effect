import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Button as KitButton,
  type ButtonElement,
  makeAutocompleteFilter,
  type PopoverProps
} from "effect/ui/kit"
import { cn } from "#lib/cn"
import {
  type ComposerItemValue,
  type ComposerQuery,
  type ComposerTokenPart,
  type ComposerTrigger,
  type ComposerValue,
  getComposerText
} from "#lib/composer-document"
import {
  type ComposerChangeDetails,
  ComposerEditor,
  ComposerPopover,
  type RenderComposerToken
} from "#lib/composer-editor"
import { type Styleable, styled } from "#lib/element"
import { popupInBodyStyle } from "#lib/popup"
import { ScrollArea } from "#ui/scroll-area"

/**
 * What the `children` of a `Composer` receive. Its values describe the draft:
 * `value`, `isEmpty`, `canSubmit`, `disabled`, `readOnly` and `status`, the
 * active trigger's. Its `submit`, `insertTrigger` and `reset` make a button of
 * yours do that:
 * `Button(h, { element: composer.insertTrigger(h.button, "@"), size: "icon" })`.
 *
 * This is `useComposerContext`: hand it to the functions that draw what is
 * inside the composer.
 */
export type ComposerParts = Component.Headless.Parts<typeof ComposerEditor>

interface ClassOption {
  readonly class?: string | undefined
}

/** Where a composer has its actions. */
export type ComposerLayout = "stacked" | "adaptive"
/** How a `ComposerToken` looks. */
export type ComposerTokenVariant = "default" | "chip"

type FrameElement<Msg> =
  | ReturnType<Html.H<Msg>["form"]["attr"]>
  | ReturnType<Html.H<Msg>["div"]["attr"]>

/** The options of a `Composer`. */
export interface ComposerOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two composers drawn by one view apart. */
  readonly key?: string | undefined
  /**
   * The caller's `h.form`, with attributes of its own, or an `h.div` for a composer inside another form.
   * `h.form` when left out.
   */
  readonly element?: FrameElement<Msg> | undefined
  /** `"adaptive"` puts the actions beside a one-line draft, and below a longer one. `"stacked"` unless set. */
  readonly layout?: ComposerLayout | undefined
  /** The draft, kept in your Model from `onValueChange`. Left out, the composer keeps its own. */
  readonly value?: ComposerValue | undefined
  /** The draft the composer starts with, and goes back to when its form is reset. */
  readonly defaultValue?: ComposerValue | undefined
  readonly onValueChange?:
    | ((value: ComposerValue, details: ComposerChangeDetails) => NoInfer<Msg> | undefined)
    | undefined
  /** Sent the draft when the user submits it. The draft stays until you clear it. */
  readonly onSubmit?: ((value: ComposerValue) => NoInfer<Msg> | undefined) | undefined
  /** Sent the suggestion query the caret is in, `null` when it leaves one. */
  readonly onQueryChange?: ((query: ComposerQuery | null) => NoInfer<Msg> | undefined) | undefined
  /** Sent a picked `"action"` item, whose query is removed from the draft. Left out, it becomes a token. */
  readonly onAction?: ((item: ComposerItemValue, query: ComposerQuery) => NoInfer<Msg> | undefined) | undefined
  /** Lets Enter submit while the popup is open with nothing to pick. */
  readonly submitOnEmptySuggestions?: boolean | undefined
  /** The sources of suggestions. They need the default, contenteditable input. */
  readonly triggers?: ReadonlyArray<ComposerTrigger> | undefined
  readonly disabled?: boolean | undefined
  readonly readOnly?: boolean | undefined
  /** Blocks submitting, while the draft can still be edited. */
  readonly submitDisabled?: boolean | undefined
  /** Lets a draft without text be submitted, for one with an attachment. */
  readonly allowEmpty?: boolean | undefined
  /** Whether Enter submits: `"always"` unless set, or `"desktop"` for a mouse or trackpad only. */
  readonly submitOnEnter?: "desktop" | "always" | "never" | undefined
  /** Adds the draft, as plain text, to the form's data under this name. */
  readonly name?: string | undefined
  /** What a screen reader is told when suggestions show. */
  readonly getSuggestionsAnnouncement?: ((count: number) => string) | undefined
  /** What the frame holds, drawn from the composer's parts: the input, the popup and the actions. */
  readonly children?: ((composer: ComposerParts) => C) | undefined
}

/** The options of a `Composer`, by the name of the component. */
export type ComposerProps<Msg, C extends View.Children<Msg> = View.Children<Msg>> = ComposerOptions<Msg, C>

const defaultAnnouncement = (count: number): string =>
  `${count} suggestion${count === 1 ? "" : "s"} available. Use the up and down arrow keys to navigate.`

const noTriggers: ReadonlyArray<ComposerTrigger> = []
const emptyValue: ComposerValue = []

/**
 * A message box that grows with its text, with mentions, commands and other
 * suggestions typed after a trigger character:
 *
 * ```ts
 * Composer(h, {
 *   value: model.draft,
 *   onValueChange: (value) => Message.EditedDraft({ value }),
 *   onSubmit: (value) => Message.SubmittedDraft({ value }),
 *   children: (composer) => [
 *     ComposerInput(h, composer, { placeholder: "Write a message…" }),
 *     ComposerActions(h).children(
 *       ComposerActionGroup(h, { align: "end" }).children(
 *         Button(h, { element: ComposerSubmit(h, composer), size: "icon" }).children("Send")
 *       )
 *     )
 *   ]
 * })
 * ```
 *
 * Enter submits, Shift and Enter start a new line. A controlled `value` has
 * to be stored as `onValueChange` reports it: an edit the owner doesn't take
 * is undone.
 */
export const Composer = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ComposerOptions<Msg, C> = {}
) => {
  const announce = options.getSuggestionsAnnouncement ?? defaultAnnouncement
  return ComposerEditor(h, {
    key: options.key,
    props: {
      value: options.value,
      defaultValue: options.defaultValue ?? emptyValue,
      triggers: options.triggers ?? noTriggers,
      disabled: options.disabled === true,
      readOnly: options.readOnly === true,
      submitDisabled: options.submitDisabled === true,
      allowEmpty: options.allowEmpty === true,
      submitOnEnter: options.submitOnEnter ?? "always",
      submitOnEmptySuggestions: options.submitOnEmptySuggestions === true,
      reportsActions: options.onAction !== undefined
    },
    onEmit: {
      Updated: ({ reason, value }) => options.onValueChange?.(value, { reason }),
      Submitted: ({ value }) => options.onSubmit?.(value),
      ChangedQuery: ({ query }) => options.onQueryChange?.(query),
      SelectedAction: ({ item, query }) => options.onAction?.(item, query)
    },
    view: (composer) => {
      // Either element takes the same attributes and children: only its tag differs.
      const element = (options.element ?? h.form) as ReturnType<Html.H<Msg>["form"]["attr"]>
      return composer
        .root(
          styled(
            element,
            "composer",
            "relative flex min-h-0 min-w-0 cursor-text flex-col data-disabled:cursor-default rounded-(--composer-radius) border border-input bg-background not-dark:bg-clip-padding pb-[calc(var(--composer-padding)-1px)] text-foreground shadow-xs/5 ring-ring/24 transition-shadow [--composer-radius:var(--radius-xl)] [--composer-max-rows:4] [--composer-padding:--spacing(2)] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--composer-radius)-1px)] not-data-disabled:not-has-[[data-slot=composer-input]:focus-visible]:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-[[data-slot=composer-input]:focus-visible]:has-aria-invalid:border-destructive/64 has-[[data-slot=composer-input]:focus-visible]:has-aria-invalid:ring-destructive/16 has-[[data-slot=composer-input]:focus-visible]:border-ring has-aria-invalid:border-destructive/36 has-[[data-slot=composer-input]:focus-visible]:shadow-none has-aria-invalid:shadow-none has-[[data-slot=composer-input]:focus-visible]:ring-[3px] aria-invalid:border-destructive/36 aria-invalid:shadow-none data-disabled:opacity-64 data-disabled:shadow-none dark:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:has-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-has-[[data-slot=composer-input]:focus-visible]:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] md:[--composer-max-rows:8]",
            "data-[layout=adaptive]:data-multiline:grid-rows-[minmax(0,1fr)_auto] data-[layout=adaptive]:grid data-[layout=adaptive]:grid-cols-[auto_minmax(0,1fr)_auto] data-[layout=adaptive]:items-center data-[layout=adaptive]:not-data-multiline:px-[calc(--spacing(2)-1px)] data-[layout=adaptive]:not-data-multiline:pt-[calc(var(--composer-padding)-1px)]",
            options.class
          )
        )
        .attr("data-layout", options.layout ?? "stacked")
        .children(
          options.children?.(composer) ?? [],
          options.name !== undefined && options.name !== "" &&
            h.input
              .attrs({ type: "hidden", name: options.name, value: getComposerText(composer.value) })
              .disabled(composer.disabled),
          h.span
            .attrs({
              role: "status",
              "aria-atomic": "true",
              style:
                "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"
            })
            .children(composer.suggestionCount > 0 ? announce(composer.suggestionCount) : "")
        )
    }
  })
}

type InputElement<Msg> =
  | ReturnType<Html.H<Msg>["div"]["attr"]>
  | ReturnType<Html.H<Msg>["textarea"]["attr"]>

/** The options of a `ComposerInput`. */
export interface ComposerInputOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div`, with an `aria-label` and other attributes, or an `h.textarea` for a draft that is
   * only plain text. `h.div` when left out.
   */
  readonly element?: InputElement<Msg> | undefined
  readonly placeholder?: string | undefined
  /** Draws a picked mention or action, usually a `ComposerToken`. Its content sends no messages. */
  readonly renderToken?: RenderComposerToken | undefined
}

const defaultToken: RenderComposerToken = (h, token) => ComposerToken(h, { token })

/**
 * Where the draft is written, in a scroll area that grows with it up to
 * `--composer-max-rows`. Give it a name:
 * `ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message") })`.
 */
export const ComposerInput = <Msg>(
  h: Html.H<Msg>,
  composer: ComposerParts,
  options: ComposerInputOptions<Msg> = {}
) => {
  // As in `Composer`, the part tells the two tags apart.
  const element = (options.element ?? h.div) as ReturnType<Html.H<Msg>["div"]["attr"]>
  const input = composer.input(
    styled(
      element,
      "composer-input",
      "field-sizing-content wrap-anywhere relative block min-h-[calc(var(--composer-min-rows,1)*1lh+--spacing(2))] w-full min-w-0 resize-none whitespace-pre-wrap border-0 bg-transparent in-[[data-layout=adaptive]:not([data-multiline])]:px-1 px-[calc(--spacing(3)-1px)] py-1 outline-none placeholder:text-muted-foreground/72 data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:text-muted-foreground/72 data-empty:before:content-[attr(data-placeholder)] md:in-data-[layout=adaptive]:min-h-[calc(var(--composer-min-rows,1)*1lh+--spacing(2))] md:min-h-[calc(var(--composer-min-rows,2)*1lh+--spacing(2))]",
      options.class
    ),
    { placeholder: options.placeholder, renderToken: options.renderToken ?? defaultToken }
  )
  return ScrollArea(h, {
    key: `${composer.id}-input`,
    element: h.div.attr("data-slot", "composer-scroll-area"),
    class:
      "in-[[data-layout=adaptive][data-multiline]]:col-span-full in-[[data-layout=adaptive][data-multiline]]:col-start-1 in-data-[layout=adaptive]:col-start-2 in-data-[layout=adaptive]:row-start-1 flex h-auto! min-h-0 min-w-0 flex-col in-[[data-layout=adaptive][data-multiline]]:self-stretch in-[[data-layout=adaptive]:not([data-multiline])]:rounded-none rounded-t-[inherit] text-base [--composer-scroll-padding:var(--composer-padding)] in-[[data-layout=adaptive]:not([data-multiline])]:[--composer-scroll-padding:0px] **:data-[slot=scroll-area-viewport]:h-auto! **:data-[slot=scroll-area-viewport]:max-h-[min(var(--composer-max-height,calc(var(--composer-max-rows,8)*var(--composer-line-height,1lh)+var(--composer-input-padding,--spacing(2))+var(--composer-scroll-padding))),50dvh)] **:data-[slot=scroll-area-viewport]:min-h-0 **:data-[slot=scroll-area-content]:pt-[max(0px,calc(var(--composer-scroll-padding)-1px))] **:data-[slot=scroll-area-viewport]:pb-0! md:text-sm",
    overscrollContain: true,
    scrollFade: true,
    children: [input]
  })
}

/**
 * A picked mention or action, as text or, with `variant: "chip"`, as a
 * rounded chip that hides the trigger and can take an `icon`. The label is
 * the token's, or the given `children`. Return it from `renderToken`.
 */
export const ComposerToken = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly token: ComposerTokenPart
    readonly variant?: ComposerTokenVariant | undefined
    readonly icon?: View.Content<Msg> | undefined
    readonly children?: C | undefined
  }
) => {
  const { icon, token } = options
  const variant = options.variant ?? "default"
  return h.span
    .class(cn(
      "wrap-break-word inline cursor-default align-baseline font-normal text-primary data-[variant=default]:font-medium data-[variant=chip]:box-decoration-clone data-[variant=chip]:rounded-md data-[variant=chip]:bg-accent data-[variant=chip]:px-1.5 data-[variant=chip]:py-px data-[variant=chip]:text-accent-foreground [&_[data-slot=composer-token-icon]:empty]:hidden [&_[data-slot=composer-token-icon]>svg]:size-3.5",
      options.class
    ))
    .attrs({
      contenteditable: "false",
      "data-kind": token.kind,
      "data-slot": "composer-token",
      "data-type": token.type,
      "data-variant": variant
    })
    .children(
      variant === "chip" && icon !== undefined &&
        h.span
          // Raw, so Tailwind reads the class from this file as the browser gets it.
          .class(String.raw`inline whitespace-nowrap opacity-80 after:content-['\2060\00a0'] [&>svg]:inline-block [&>svg]:align-[-0.125em]`)
          .attrs({ "aria-hidden": "true", "data-slot": "composer-token-icon" })
          .children(icon),
      h.span
        .attr("data-slot", "composer-token-label")
        .children(variant === "default" && token.trigger, options.children ?? token.label)
    )
}

/** The options of a `ComposerPopup`. */
export interface ComposerPopupProps<Msg, C extends View.Children<Msg>>
  extends ClassOption, Pick<PopoverProps, "side" | "align" | "sideOffset" | "alignOffset" | "anchor">
{
  /** The caller's `h.div` for the popup, to give it attributes such as `aria-busy`. */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** Classes for the box that places the popup. */
  readonly positionerClass?: string | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while it is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
  readonly children?: C | undefined
}

/**
 * The box the suggestions show in, as wide as the composer and above it. It
 * opens by itself while the caret is in a query that has suggestions. `side`
 * is `"top"`, `align` `"start"` and `sideOffset` `4` unless set, and `anchor`
 * the composer's frame.
 */
export const ComposerPopup = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  composer: ComposerParts,
  options: ComposerPopupProps<Msg, C> = {}
) =>
  ComposerPopover(h, {
    key: composer.id,
    props: {
      rootId: composer.rootId,
      open: composer.open,
      keepMounted: options.portalProps?.keepMounted,
      anchor: options.anchor,
      side: options.side ?? "top",
      align: options.align ?? "start",
      sideOffset: options.sideOffset ?? 4,
      alignOffset: options.alignOffset,
      collisionAvoidance: { fallbackAxisSide: "none" }
    },
    view: (popover) =>
      popover.portal(h.div)?.children(
        popover
          .positioner(
            h.div
              .class(cn("z-50 w-(--anchor-width)", options.positionerClass))
              .attrs({ "data-slot": "composer-positioner", hidden: popover.mounted ? undefined : "" })
              .style(popupInBodyStyle)
          )
          .children(
            popover
              .popup(
                styled(
                  options.element ?? h.div,
                  "composer-popup",
                  "relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) flex-col rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-opacity before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:invisible data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                  options.class
                ).forward((popup) => popup.attr("role", "presentation"))
              )
              .children(options.children ?? [])
          )
      ) ?? h.text("")
  })

/**
 * The scrolling list of suggestions. Pass a function to draw each one that
 * matches: `children: (item) => ComposerItem(h, composer, { value: item }).children(item.label)`.
 */
export const ComposerList = <Msg, Item extends View.Children<Msg>[number] = never>(
  h: Html.H<Msg>,
  composer: ComposerParts,
  options: ClassOption & {
    /** The caller's `h.div` for the list. */
    readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
    readonly children?: ReadonlyArray<Item> | ((item: ComposerItemValue, index: number) => Item) | undefined
  } = {}
) => {
  const { children } = options
  const items = typeof children === "function" ? composer.items.map(children) : children ?? []
  return ScrollArea(h, {
    key: `${composer.id}-list`,
    class: "flex flex-col *:data-[slot=scroll-area-viewport]:max-h-64 *:data-[slot=scroll-area-viewport]:min-h-0",
    overscrollContain: true,
    scrollbarGutter: true,
    scrollFade: true,
    children: [
      composer
        .list(
          styled(
            options.element ?? h.div,
            "composer-list",
            "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
            options.class
          )
        )
        .children(items)
    ]
  })
}

/**
 * A suggestion. Pass the item it stands for as `value`, and chain what it
 * shows. A click picks it, unless a `click` handler you chain cancels the
 * click, which it does by returning a message with `preventDefault`:
 * `.on("click", ({ shift }) => shift ? Message.ClickedToKeepOpen() : undefined, { preventDefault: true })`.
 */
export const ComposerItem = <Msg, R = never>(
  h: Html.H<Msg>,
  composer: ComposerParts,
  options: ClassOption & {
    /** The caller's `h.button`. */
    readonly element?: ButtonElement<Msg, R> | undefined
    readonly value?: ComposerItemValue | undefined
    readonly disabled?: boolean | undefined
  } = {}
): ButtonElement<Msg, R> => {
  const { value } = options
  const element: ButtonElement<Msg, R> = options.element ?? (value === undefined ? h.button : h.button.key(value.id))
  return composer.item(
    styled(
      element,
      "composer-item",
      "flex min-h-8 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-start text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm",
      options.class
    ),
    value,
    options.disabled === true || value?.disabled === true
  )
}

/**
 * A line of text in the popup, such as "Searching…", that is also read out.
 * Pass `element` to draw it as another tag: `ComposerStatus(h, { element: h.p })`.
 */
export function ComposerStatus<Msg>(h: Html.H<Msg>, options?: ClassOption): ReturnType<Html.H<Msg>["div"]["attr"]>
export function ComposerStatus<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element: E }
): ReturnType<E["attr"]>
export function ComposerStatus<Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined } = {}
): unknown {
  const element = options.element ?? h.div
  const status = styled(
    element,
    "composer-status",
    "px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0",
    options.class
  )
  return element.elementAttrs["role"] === undefined ? status.attr("role", "status") : status
}

/**
 * The row of controls. Put it after the input, with one or two
 * `ComposerActionGroup`s in it, and nothing around them: an adaptive composer
 * places the input and the groups on one grid. For a control that opens a
 * popup, call the kit component around the group and return the group from
 * its `view`, instead of a `<div>` around the trigger and its popup:
 * `Tooltip(h, { ..., view: (tooltip) => ComposerActionGroup(h).children(TooltipTrigger(h, tooltip), TooltipPopup(h, tooltip).children("Attach")) })`.
 */
export const ComposerActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn(
      "in-data-[layout=adaptive]:col-span-full in-data-[layout=adaptive]:row-start-2 mx-[calc(--spacing(2)-1px)] flex in-[[data-layout=adaptive]:not([data-multiline])]:contents shrink-0 items-center justify-between gap-2",
      options.class
    ))
    .attr("data-slot", "composer-actions")

/** Controls at the `"start"` or the `"end"` of the row. `ComposerActions` shows how to put one with a popup in it. */
export const ComposerActionGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly align?: "start" | "end" | undefined } = {}
) => {
  const align = options.align ?? "start"
  return h.div
    .class(cn(
      "in-[[data-layout=adaptive]:not([data-multiline])]:row-start-1 flex min-w-0 flex-wrap items-center gap-1",
      align === "start"
        ? "in-[[data-layout=adaptive]:not([data-multiline])]:col-start-1 in-[[data-layout=adaptive]:not([data-multiline])]:me-2"
        : "in-[[data-layout=adaptive]:not([data-multiline])]:col-start-3 in-[[data-layout=adaptive]:not([data-multiline])]:ms-2 ms-auto justify-end",
      options.class
    ))
    .attrs({ "data-align": align, "data-slot": "composer-action-group" })
}

/**
 * The button that submits the draft, disabled while it can't be. To give it a
 * look, pass it to `Button`:
 * `Button(h, { element: ComposerSubmit(h, composer), size: "icon" }).attr("aria-label", "Send message")`.
 */
export const ComposerSubmit = <Msg, R = never>(
  h: Html.H<Msg>,
  composer: ComposerParts,
  options: ClassOption & {
    /** The caller's `h.button`. */
    readonly element?: ButtonElement<Msg, R> | undefined
    /** This button's own state. To stop Enter from submitting too, set `submitDisabled` on the `Composer`. */
    readonly disabled?: boolean | undefined
    /** Keeps the disabled button in the tab order. */
    readonly focusableWhenDisabled?: boolean | undefined
  } = {}
): ButtonElement<Msg, R> => {
  const disabled = options.disabled ?? !composer.canSubmit
  const element: ButtonElement<Msg, R> = options.element ?? h.button
  const button = styled(element, "composer-submit", options.class)
  return KitButton(h, {
    element: disabled ? button : composer.submit(button),
    props: { disabled, focusableWhenDisabled: disabled ? options.focusableWhenDisabled : undefined }
  })
}

/** The matchers the composer filters with, which ignore case and accents, for a trigger's own `filter`. */
export const useComposerFilter = makeAutocompleteFilter

export {
  ComposerItemValue,
  ComposerPart,
  ComposerQuery,
  ComposerTokenPart,
  ComposerTrigger,
  ComposerValue,
  getComposerText
} from "#lib/composer-document"
export type { ComposerItemFilter } from "#lib/composer-document"
export type { ComposerChangeDetails, RenderComposerToken } from "#lib/composer-editor"
