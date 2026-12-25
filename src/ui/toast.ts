import { cn } from "#lib/cn"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import { buttonVariants } from "#ui/button"
import { Schema, Struct } from "effect"
import { Component, Mount, UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Positioning,
  ToastData as KitToastData,
  type ToastItem,
  ToastProvider as KitToastProvider
} from "effect/ui/kit"

const TOAST_ICONS = {
  error: CircleAlertIcon,
  info: InfoIcon,
  loading: LoaderCircleIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon
} as const

/** Where on the screen a `ToastProvider` stacks its toasts. */
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

type SwipeDirection = "up" | "down" | "left" | "right"

const getSwipeDirection = (position: ToastPosition): ReadonlyArray<SwipeDirection> => {
  const verticalDirection: SwipeDirection = position.startsWith("top") ? "up" : "down"
  if (position.includes("center")) return [verticalDirection]
  if (position.includes("left")) return ["left", verticalDirection]
  return ["right", verticalDirection]
}

// What this design adds to the kit's toast. The kit's provider doesn't carry it, so the manager keeps it by id.
const extraFields = {
  actionProps: Schema.optional(Schema.Struct({ children: Schema.String })),
  data: Schema.optional(Schema.Struct({
    rootProps: Schema.optional(Schema.Record(Schema.String, Schema.String)),
    tooltipStyle: Schema.optional(Schema.Boolean)
  })),
  positionerProps: Schema.optional(Schema.Struct(Positioning.PositionerFields))
}

/**
 * A toast as `toastManager` and `anchoredToastManager` take it.
 *
 * - `id`: picked by the sender. Adding a toast whose `id` already shows
 *   updates it in place, restarts its timer and replays a short animation.
 * - `title`, `description`: its text.
 * - `type`: `"success"`, `"error"`, `"info"`, `"warning"` or `"loading"` for
 *   an icon. A loading toast never times out.
 * - `timeout`: milliseconds before it closes, the provider's by default. `0` keeps it.
 * - `priority`: `"high"` has screen readers announce it at once.
 * - `actionProps`: `{ children }`, the label of a button. See `toastManager` for its press.
 * - `data`: `rootProps` are attributes for the toast's element, and
 *   `tooltipStyle` draws an anchored toast as a tooltip, with its title only.
 * - `positionerProps`: for an anchored toast, `anchor`, the `id` of the
 *   element it shows next to, with `side` (`"top"`), `align` (`"center"`),
 *   `sideOffset` (`4`) and the kit's other placement options.
 */
export const ToastData = Schema.Struct({ ...KitToastData.fields, ...extraFields })
/** A toast, as the `ToastData` schema describes it. */
export type ToastData = typeof ToastData.Type

const extraKeys = ["actionProps", "data", "positionerProps"] as const

const ToastManagerMessage = UiSchema.TaggedEnum({
  RequestedAdd: { toast: ToastData },
  RequestedUpdate: ToastData.fields,
  RequestedClose: { id: Schema.String },
  PressedAction: { id: Schema.String },
  RemovedToasts: { ids: Schema.Array(Schema.String) }
})

const Extras = Schema.Struct({
  ...extraFields,
  /** How often the toast was added again or updated while it shows. */
  updateKey: Schema.Finite
})
type Extras = typeof Extras.Type

const noExtras: Extras = { updateKey: 0 }

/** What a manager shares with the components that read it: the last press of a toast's action button. */
export interface ToastManagerValue {
  /** `null` before the first press. `count` grows with each, so pressing the same toast's action again is a change. */
  readonly action: { readonly id: string; readonly count: number } | null
}

const makeToastManager = <const Name extends string>(name: Name) =>
  Html.component({
    name,
    // The toasts the kit's provider holds.
    props: Schema.Struct({
      toasts: Schema.Array(Schema.Struct({ id: Schema.String, transitionStatus: Schema.optional(Schema.String) }))
    }),
    model: Schema.Struct({
      extras: Schema.Record(Schema.String, Extras),
      action: Schema.NullOr(Schema.Struct({ id: Schema.String, count: Schema.Finite }))
    }),
    message: ToastManagerMessage,
    shares: {
      value: ({ model }): ToastManagerValue => ({ action: model.action }),
      receives: ["RequestedAdd", "RequestedUpdate", "RequestedClose"]
    },
    restore: false
  }).make({
    init: () => ({ extras: {}, action: null }),
    onPropsChange: (props, previous) => {
      const ids = previous.toasts.map(({ id }) => id).filter((id) => !props.toasts.some((toast) => toast.id === id))
      return ids.length === 0 ? undefined : ToastManagerMessage.RemovedToasts({ ids })
    },
    update: {
      RequestedAdd: ($, { toast }) => {
        const { extras } = $.model
        // Added again while it leaves, a toast is a new one.
        const existing = closing($.props.toasts, toast.id) ? undefined : extras[toast.id]
        const updateKey = existing === undefined ? 0 : existing.updateKey + 1
        return $.evolve({ extras: { ...extras, [toast.id]: { ...Struct.pick(toast, extraKeys), updateKey } } })
          .send(KitToastProvider, { _tag: "RequestedAdd", toast: Struct.omit(toast, extraKeys) })
      },
      RequestedUpdate: ($, changes) => {
        const { extras } = $.model
        const existing = extras[changes.id]
        // One that leaves, or that this manager didn't add, has nothing here to change.
        const next = existing === undefined || closing($.props.toasts, changes.id)
          ? extras
          : {
            ...extras,
            [changes.id]: { ...existing, ...Struct.pick(changes, extraKeys), updateKey: existing.updateKey + 1 }
          }
        return $.evolve({ extras: next }).send(KitToastProvider, Struct.omit(changes, extraKeys))
      },
      RequestedClose: ($, message) => $.send(KitToastProvider, message),
      PressedAction: ($, { id }) => $.evolve({ action: { id, count: ($.model.action?.count ?? 0) + 1 } }),
      RemovedToasts: ($, { ids }) =>
        $.evolve({
          extras: Object.fromEntries(Object.entries($.model.extras).filter(([id]) => !ids.includes(id)))
        })
    },
    parts: (p, model) => ({
      extrasOf: (id: string): Extras => model.extras[id] ?? noExtras,
      action: p.part("button", (b, id: string) => b.on("click", ToastManagerMessage.PressedAction({ id })))
    })
  })

const closing = (
  toasts: ReadonlyArray<{ readonly id: string; readonly transitionStatus?: string | undefined }>,
  id: string
): boolean => toasts.some((toast) => toast.id === id && toast.transitionStatus === "ending")

/**
 * The stacked toasts of the `ToastProvider` above. Any component below it
 * posts from its `update`, naming the toast by an `id` it picks:
 *
 * ```ts
 * ClickedSave: ($) =>
 *   $.send(toastManager, {
 *     _tag: "RequestedAdd",
 *     toast: { id: "saved", title: "Saved", type: "success" }
 *   })
 * ```
 *
 * `{ _tag: "RequestedUpdate", id, ...changes }` changes the fields it names,
 * `undefined` clearing one, and `{ _tag: "RequestedClose", id }` closes the
 * toast. Work that shows its progress is a `RequestedAdd` with
 * `type: "loading"`, then a `RequestedUpdate` with the result.
 *
 * Code outside the components posts with the kit's `Toaster` service: draw the
 * kit's `ToasterRelay` in the `ToastProvider`'s children. It posts what the
 * kit's toast has, so no `actionProps`, `data` or `positionerProps`.
 *
 * The component that wants the press of a toast's action button reads the
 * manager, and answers when the press is of its own toast:
 *
 * ```ts
 * reads: {
 *   toasts: {
 *     provider: toastManager,
 *     onChange: ({ action }) => action?.id === "archived" ? Message.PressedUndo() : undefined
 *   }
 * }
 * ```
 */
export const toastManager = makeToastManager("toastManager")

/**
 * The anchored toasts of the `AnchoredToastProvider` above, each shown next
 * to an element. It takes the same messages as `toastManager`, with the
 * element's `id` in `positionerProps`:
 *
 * ```ts
 * $.send(anchoredToastManager, {
 *   _tag: "RequestedAdd",
 *   toast: { id: "copied", title: "Copied!", data: { tooltipStyle: true }, positionerProps: { anchor: "copy-button" } }
 * })
 * ```
 */
export const anchoredToastManager = makeToastManager("anchoredToastManager")

type ToastManagerParts = Component.Headless.Parts<typeof toastManager>
type KitParts = Component.Headless.Parts<typeof KitToastProvider>

const upsertReplayClassName = (type: string | undefined, updateKey: number): string | undefined => {
  if (updateKey <= 0) return undefined
  const isEven = updateKey % 2 === 0
  if (type === "error") {
    return isEven
      ? "animate-toast-error-even motion-reduce:animate-none"
      : "animate-toast-error-odd motion-reduce:animate-none"
  }
  return isEven
    ? "animate-toast-success-even motion-reduce:animate-none"
    : "animate-toast-success-odd motion-reduce:animate-none"
}

const toastTitle = <Msg>(h: Html.H<Msg>, kit: KitParts, toast: ToastItem, className?: string) =>
  toast.title !== undefined &&
  kit
    .title({ element: h.div.attrs({ class: className, "data-slot": "toast-title" }), toast })
    .children(toast.title)

// The icon, the text and the action button: the inside of every toast but a tooltip-like one.
const toastBody = <Msg>(h: Html.H<Msg>, kit: KitParts, manager: ToastManagerParts, toast: ToastItem) => {
  const icon = Object.hasOwn(TOAST_ICONS, toast.type ?? "")
    ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
    : undefined
  const { actionProps } = manager.extrasOf(toast.id)
  return [
    h.div.class("flex gap-2").children(
      icon !== undefined &&
        h.div
          .class("[&>svg]:h-lh [&>svg]:w-4 [&_svg]:pointer-events-none [&_svg]:shrink-0")
          .attr("data-slot", "toast-icon")
          .children(icon(h, {
            class:
              "in-data-[type=loading]:animate-spin in-data-[type=error]:text-destructive in-data-[type=info]:text-info in-data-[type=success]:text-success in-data-[type=warning]:text-warning in-data-[type=loading]:opacity-80"
          })),
      h.div.class("flex flex-col gap-0.5").children(
        toastTitle(h, kit, toast, "font-medium"),
        toast.description !== undefined &&
          kit
            .description({
              element: h.div.class("text-muted-foreground").attr("data-slot", "toast-description"),
              toast
            })
            .children(toast.description)
      )
    ),
    actionProps !== undefined &&
    manager
      .action(
        kit.action({
          element: h.button.class(buttonVariants({ size: "xs" })).attr("data-slot", "toast-action"),
          toast
        }),
        toast.id
      )
      .children(actionProps.children)
  ] as const
}

const stackedToasts = <Msg>(
  h: Html.H<Msg>,
  kit: KitParts,
  manager: ToastManagerParts,
  position: ToastPosition
) =>
  kit
    .viewport(
      h.div
        .class(cn(
          popupInBody,
          // The browser's own box of a popover is cleared, and the resting place of a swipe is set.
          "inset-auto overflow-visible [--toast-swipe-movement-x:0px] [--toast-swipe-movement-y:0px]",
          "fixed z-60 mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]",
          // Vertical positioning
          "data-[position*=top]:top-(--toast-inset)",
          "data-[position*=bottom]:bottom-(--toast-inset)",
          // Horizontal positioning
          "data-[position*=left]:left-(--toast-inset)",
          "data-[position*=right]:right-(--toast-inset)",
          "data-[position*=center]:left-1/2 data-[position*=center]:-translate-x-1/2"
        ))
        .attrs({ "data-position": position, "data-slot": "toast-viewport" })
    )
    .children(
      kit.toasts.map((toast) => {
        const { data, updateKey } = manager.extrasOf(toast.id)
        return kit
          .root({
            element: h.div
              .class(cn(
                "absolute z-[calc(9999-var(--toast-index))] h-(--toast-calc-height) w-full select-none rounded-lg border bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(1%*max(0,var(--toast-index,0))))] not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 [transition:transform_.5s_cubic-bezier(.22,1,.36,1),opacity_.5s,height_.15s,background-color_.5s] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-expanded:bg-popover dark:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(6%*max(0,var(--toast-index,0))))] dark:data-expanded:bg-popover dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                // Base positioning using data-position
                "data-[position*=right]:right-0 data-[position*=right]:left-auto",
                "data-[position*=left]:right-auto data-[position*=left]:left-0",
                "data-[position*=center]:right-0 data-[position*=center]:left-0",
                "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-[50%_calc(50%-50%*min(var(--toast-index,0),1))]",
                "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-[50%_calc(50%+50%*min(var(--toast-index,0),1))]",
                // Gap fill for hover
                "after:absolute after:left-0 after:h-[calc(var(--toast-gap)+1px)] after:w-full",
                "data-[position*=top]:after:top-full",
                "data-[position*=bottom]:after:bottom-full",
                // Define some variables
                "[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.1)))] [--toast-shrink:calc(1-var(--toast-scale))]",
                // Define offset-y variable
                "data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]",
                "data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]",
                // Default state transform
                "data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                "data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                // Limited state
                "data-limited:opacity-0",
                // Expanded state
                "data-expanded:h-(--toast-height)",
                "data-position:data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))]",
                // Starting and ending animations
                "motion-safe:data-[position*=top]:data-starting-style:transform-[translateY(calc(-100%-var(--toast-inset)))]",
                "motion-safe:data-[position*=bottom]:data-starting-style:transform-[translateY(calc(100%+var(--toast-inset)))]",
                "data-ending-style:opacity-0",
                // Reduced motion: no travel, fade in and out in place
                "motion-reduce:data-starting-style:opacity-0 motion-reduce:[transition:opacity_.5s,height_.15s,background-color_.5s]",
                // Ending animations (direction-aware)
                "motion-safe:data-[position*=top]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(-100%-var(--toast-inset)))]",
                "motion-safe:data-[position*=bottom]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(100%+var(--toast-inset)))]",
                "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
                // Ending animations (expanded)
                "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
                upsertReplayClassName(toast.type, updateKey)
              ))
              .attrs({ ...data?.rootProps, "data-position": position }),
            toast
          })
          .children(
            kit
              .content({
                element: h.div.class(
                  "pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm transition-opacity duration-250 data-behind:not-data-expanded:pointer-events-none data-behind:opacity-0 data-expanded:opacity-100"
                ),
                toast
              })
              .children(toastBody(h, kit, manager, toast))
          )
      })
    )

const anchoredToasts = <Msg>(h: Html.H<Msg>, kit: KitParts, manager: ToastManagerParts) =>
  kit
    .viewport(
      h.div
        .class(cn(
          popupInBody,
          // A strip with no height at the page's origin, which the positioners count from.
          "absolute inset-auto top-0 left-0 w-full overflow-visible",
          "outline-none"
        ))
        .attr("data-slot", "toast-viewport-anchored")
    )
    .children(
      kit.toasts.map((toast) => {
        const { data, positionerProps, updateKey } = manager.extrasOf(toast.id)
        if (positionerProps?.anchor === undefined) return null
        const tooltipStyle = data?.tooltipStyle ?? false
        const placement = Positioning.trackArgs(
          { ...positionerProps, sideOffset: positionerProps.sideOffset ?? 4 },
          { side: "top", anchorSelector: ":not(*)" }
        )
        return h.div
          .key(toast.id)
          .class("z-60 max-w-[min(--spacing(64),var(--available-width))]")
          .attrs({ "data-slot": "toast-positioner", style: Positioning.positionerStyle(placement.positionMethod) })
          // Writes the place on the element. Nothing drawn here depends on the side it ends up on.
          .onMount(Positioning.TrackPosition(placement).pipe(Mount.map(() => Component.noop)))
          .children(
            kit
              .root({
                element: h.div
                  .class(cn(
                    "relative text-balance border bg-popover not-dark:bg-clip-padding text-popover-foreground text-xs transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-98 motion-safe:data-starting-style:scale-98 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                    tooltipStyle
                      ? "rounded-md shadow-md/5 before:rounded-[calc(var(--radius-md)-1px)]"
                      : "rounded-lg shadow-lg/5 before:rounded-[calc(var(--radius-lg)-1px)]",
                    upsertReplayClassName(toast.type, updateKey)
                  ))
                  .attrs({ ...data?.rootProps, "data-slot": "toast-popup" }),
                toast
              })
              .children(
                tooltipStyle
                  ? kit
                    .content({ element: h.div.class("pointer-events-auto px-2 py-1"), toast })
                    .children(toastTitle(h, kit, toast))
                  : kit
                    .content({
                      element: h.div.class(
                        "pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm"
                      ),
                      toast
                    })
                    .children(toastBody(h, kit, manager, toast))
              )
          )
      })
    )

interface ProviderOptions<Msg, C extends View.Children<Msg>> {
  /** Tells two providers of one kind drawn by one view apart. */
  readonly key?: string | undefined
  /** Milliseconds before a toast without its own `timeout` closes, 5000 by default. `0` keeps toasts until closed. */
  readonly timeout?: number | undefined
  /** How many toasts show at once, 3 by default. */
  readonly limit?: number | undefined
  /** The message for a toast that closed on its own, by Escape or by a swipe, from its `id`. */
  readonly onDismissed?: ((id: string) => NoInfer<Msg> | undefined) | undefined
  /** The app. Only what is in here can post toasts. */
  readonly children?: C | undefined
}

/** The options of `ToastProvider`. */
export interface ToastProviderProps<Msg, C extends View.Children<Msg> = []> extends ProviderOptions<Msg, C> {
  /** The corner or edge of the screen the toasts stack at. `"bottom-right"` unless set. */
  readonly position?: ToastPosition | undefined
}

/** The options of `AnchoredToastProvider`. */
export interface AnchoredToastProviderProps<Msg, C extends View.Children<Msg> = []> extends ProviderOptions<Msg, C> {}

/**
 * Shows the toasts posted to `toastManager`, stacked at `position`. Draw it
 * once, around the app:
 * `ToastProvider(h, { position: "top-center", children: [AnchoredToastProvider(h, { children: [App(h, {})] })] })`.
 */
export const ToastProvider = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ToastProviderProps<Msg, C> = {}
) => {
  const position = options.position ?? "bottom-right"
  return KitToastProvider(h, {
    key: options.key ?? "toasts",
    props: { timeout: options.timeout, limit: options.limit, swipeDirections: getSwipeDirection(position) },
    onEmit: { Dismissed: ({ id }) => options.onDismissed?.(id) },
    view: (kit) =>
      toastManager(h, {
        props: { toasts: kit.toasts },
        view: (manager) =>
          h.div
            .class("contents")
            .children(options.children ?? [])
            .children(stackedToasts(h, kit, manager, position))
      })
  })
}

/**
 * Shows the toasts posted to `anchoredToastManager`, each next to its
 * anchor. Draw it once, around the app, inside or around `ToastProvider`. A
 * toast without `positionerProps.anchor` isn't drawn.
 */
export const AnchoredToastProvider = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: AnchoredToastProviderProps<Msg, C> = {}
) =>
  KitToastProvider(h, {
    key: options.key ?? "anchored-toasts",
    props: { timeout: options.timeout, limit: options.limit },
    onEmit: { Dismissed: ({ id }) => options.onDismissed?.(id) },
    view: (kit) =>
      anchoredToastManager(h, {
        props: { toasts: kit.toasts },
        view: (manager) =>
          h.div
            .class("contents")
            .children(options.children ?? [])
            .children(anchoredToasts(h, kit, manager))
      })
  })
