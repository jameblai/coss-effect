import { Effect, Schema, Stream } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Checkbox as KitCheckbox,
  type CheckboxProps,
  type DialogTriggerElement,
  type Drawer,
  type DrawerSwipeDirection,
  type RadioGroup
} from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { ChevronRightIcon, XIcon } from "#lib/icons"
import { popupInBodyStyle } from "#lib/popup"
import { Button } from "#ui/button"
import {
  DialogCreateHandle,
  type DialogHandleOptions,
  type DialogTitleElement,
  type DialogTriggerParts,
  SkipScrollAreasOnOpen
} from "#ui/dialog"
import { ScrollArea } from "#ui/scroll-area"

/** What a kit `Drawer`'s `view` closure receives. */
export type DrawerParts = Component.Headless.Parts<typeof Drawer>

/** What a kit `RadioGroup`'s `view` closure receives. */
export type DrawerMenuRadioGroupParts = Component.Headless.Parts<typeof RadioGroup>

/** The edge of the screen a drawer sits on. */
export type DrawerPosition = "right" | "left" | "top" | "bottom"

/** `"straight"` has square corners. `"inset"` floats off the edges of a wide screen. */
export type DrawerVariant = "default" | "straight" | "inset"

interface ClassOption {
  readonly class?: string | undefined
}

interface PositionOption {
  /** The edge the drawer sits on. The one its `swipeDirection` names unless set: set it in a right-to-left page. */
  readonly position?: DrawerPosition | undefined
}

/** `hidden` for a layer kept in the document (`keepMounted`) while nothing shows. */
const hiddenUnlessShown = (drawer: DrawerParts): "" | undefined => drawer.mounted ? undefined : ""

const swipeDirections: Record<DrawerPosition, DrawerSwipeDirection> = {
  bottom: "down",
  left: "left",
  right: "right",
  top: "up"
}

const rtlSwipeDirections: typeof swipeDirections = {
  ...swipeDirections,
  left: "right",
  right: "left"
}

const positions: Record<DrawerSwipeDirection, DrawerPosition> = {
  down: "bottom",
  left: "left",
  right: "right",
  up: "top"
}

/**
 * The kit props that put a drawer on an edge of the screen, to spread into
 * the `Drawer`'s `props`: `Drawer(h, { props: { open, ...drawerDefaults("right") }, ... })`.
 * It is swiped away toward that edge, and a bottom drawer makes room for the
 * software keyboard. In a right-to-left page `"left"` and `"right"` are the
 * other way around: pass `direction: "rtl"`, and the same `position` to
 * `DrawerPopup`.
 */
export const drawerDefaults = (
  position: DrawerPosition = "bottom",
  options: { readonly direction?: "ltr" | "rtl" | undefined } = {}
): { readonly swipeDirection: DrawerSwipeDirection; readonly virtualKeyboard: boolean } => ({
  swipeDirection: (options.direction === "rtl" ? rtlSwipeDirections : swipeDirections)[position],
  virtualKeyboard: position === "bottom"
})

const positionOf = (drawer: DrawerParts, options: PositionOption): DrawerPosition =>
  options.position ?? positions[drawer.swipeDirection]

/**
 * Gives the popup the focus as the drawer opens, unless something drawn in it
 * has `autofocus`. It marks the popup with `autofocus` itself just before the
 * drawer shows, when all that is drawn in it is there to be asked. The kit
 * reads the mark in the first frame of the opening, and it goes after that.
 */
const FocusDrawerPopup = Mount.make(
  "DrawerPortal.focusDrawerPopup",
  { args: { open: Schema.Boolean, starting: Schema.Boolean }, beforeCommit: true },
  (portal: HTMLElement, _args, changes) => {
    const own = (selector: string) =>
      Array.from(portal.querySelectorAll<HTMLElement>(selector)).find((element) =>
        element.closest("[data-dialog-portal]") === portal
      )
    let opened = false
    let openings = 0
    let marked: HTMLElement | undefined
    const unmark = () => {
      marked?.removeAttribute("autofocus")
      marked = undefined
    }
    return Stream.runForEach(changes, ({ open, starting }) =>
      Effect.sync(() => {
        if (!open) unmark()
        else if (!opened && own("[autofocus]") === undefined) {
          marked = own("[role=dialog]")
          marked?.setAttribute("autofocus", "")
        }
        if (open && !opened) openings++
        opened = open
        if (!open || starting) return
        // The kit has asked for the frame it moves the focus in by now: the frame after the next one is later.
        const opening = openings
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (openings === opening) unmark()
          })
        )
      })).pipe(Effect.as(Component.noop))
  }
)

/** What `DrawerPortal` takes. `DrawerPopup` takes it too. */
export interface DrawerPortalOptions {
  /**
   * The popup itself takes the focus as the drawer opens, unless a control in
   * it has `autofocus`, which `drawer.initialFocus` sets. `false` gives it to
   * that control, or else to the first one.
   */
  readonly focusPopup?: boolean | undefined
}

/**
 * The layer above the page that holds the drawer. `DrawerPopup` draws it.
 * `undefined` while the drawer is closed, unless the kit `Drawer`'s
 * `keepMounted` prop keeps it in the document. It holds the one `onMount` an
 * element takes: put a mount of your own on the popup.
 */
export const DrawerPortal = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: DrawerPortalOptions = {}) => {
  // Absent with the kit's `initialFocus: false`, which leaves the focus alone.
  const focuses = drawer.initialFocus(h.div).elementAttrs["autofocus"] !== undefined
  return drawer.portal(
    h.div
      .style(popupInBodyStyle)
      .onMount(
        options.focusPopup === false || !focuses
          ? SkipScrollAreasOnOpen()
          : FocusDrawerPopup({ open: drawer.open, starting: drawer.transitionStatus === "starting" })
      )
  )
}

/** What the triggers are drawn from: a drawer's parts, or a `DrawerCreateHandle` for a drawer drawn elsewhere. */
export type DrawerTriggerParts<Msg> = DialogTriggerParts<Msg>

/**
 * Stands in for a drawer's parts in `DrawerTrigger` and `DrawerMenuTrigger`,
 * for a drawer drawn somewhere else in the page. Give the drawer the same `id`:
 * `DrawerTrigger(h, DrawerCreateHandle(h, { id: "chat", open: model.chatOpen, onPress: Message.RequestedOpenChat() }))`.
 */
export const DrawerCreateHandle = <Msg>(
  h: Html.H<Msg>,
  options: DialogHandleOptions<Msg>
): DrawerTriggerParts<Msg> => DialogCreateHandle(h, options)

/** What `DrawerTrigger` and `DrawerMenuTrigger` take. */
export interface DrawerTriggerOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, with an `id` when the drawer has several triggers. `h.button` when left out. */
  readonly element?: DialogTriggerElement<Msg> | undefined
}

/**
 * The button that opens the drawer. To give it a look, pass it to `Button`:
 * `Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open")`.
 *
 * In a container styled by its direct children, such as `Group`, don't
 * wrap the trigger and the popup in a `<div>`: call `Drawer` around the
 * container and return the container from its `view`,
 * `view: (drawer) => Group(h).children(DrawerTrigger(h, drawer).children("Open"), DrawerPopup(h, drawer)?.children(...))`.
 */
export const DrawerTrigger = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerTriggerParts<Msg>,
  options: DrawerTriggerOptions<Msg> = {}
) => drawer.trigger(styled(options.element ?? h.button, "drawer-trigger", options.class))

/**
 * A button that closes the drawer. Pass it as `element` to `Button`, or to
 * `DrawerMenuItem` for an item that closes the drawer.
 */
export const DrawerClose = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.close(h.button.attrs({ class: cn(options.class) || undefined, "data-slot": "drawer-close" }))

/**
 * A strip along the drawer's edge of the screen that a swipe opens the closed
 * drawer from. Draw it outside the popup.
 */
export const DrawerSwipeArea = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: ClassOption & PositionOption & {
    /** The direction that opens the drawer. Away from the drawer's edge unless set. */
    readonly swipeDirection?: DrawerSwipeDirection | undefined
    readonly disabled?: boolean | undefined
  } = {}
) => {
  const position = positionOf(drawer, options)
  return drawer.swipeArea({
    element: h.div
      .class(cn(
        "fixed z-50 touch-none",
        position === "bottom" && "inset-x-0 bottom-0 h-8",
        position === "top" && "inset-x-0 top-0 h-8",
        position === "left" && "inset-y-0 start-0 w-8",
        position === "right" && "inset-y-0 end-0 w-8",
        options.class
      ))
      .attr("data-slot", "drawer-swipe-area"),
    swipeDirection: options.swipeDirection,
    disabled: options.disabled
  })
}

/** The layer that dims and blurs the page, and fades with a swipe. `DrawerPopup` draws it. `undefined` in a nested drawer. */
export const DrawerBackdrop = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.backdrop(
    h.div
      .class(cn(
        "fixed inset-0 z-50 bg-black/32 opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-sm transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0 supports-[-webkit-touch-callout:none]:absolute",
        options.class
      ))
      .attrs({ "data-slot": "drawer-backdrop", hidden: hiddenUnlessShown(drawer) })
      // The classes time the closing fade by it, and the kit sets it on the popup alone.
      .style({ "--drawer-swipe-strength": "1" })
  )

/** The layer that places the popup on its edge of the screen. `DrawerPopup` draws it. */
export const DrawerViewport = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: ClassOption & {
    /** The edge the popup sits on. Without one the viewport places nothing. */
    readonly position?: DrawerPosition | undefined
    readonly variant?: DrawerVariant | undefined
  } = {}
) => {
  const { position } = options
  const variant = options.variant ?? "default"
  return drawer.viewport(
    h.div
      .class(cn(
        "fixed inset-0 z-50 [--bleed:--spacing(12)] [--inset:0px]",
        "touch-none",
        position === "bottom" &&
          "grid grid-rows-[1fr_auto] pt-[max(--spacing(2),env(safe-area-inset-top,0px))] after:pointer-events-none after:fixed after:inset-x-0 after:bottom-0 after:h-(--bleed) after:bg-popover data-closed:after:opacity-0 has-[[data-swiping]]:after:opacity-0",
        position === "top" && "grid grid-rows-[auto_1fr] pb-12",
        position === "left" && "flex justify-start",
        position === "right" && "flex justify-end",
        variant === "inset" && "px-(--inset) sm:[--inset:--spacing(4)]",
        variant === "inset" && position !== "bottom" && "pt-(--inset)",
        variant === "inset" && position !== "top" && "pb-(--inset)",
        variant === "inset" && position === "bottom" && "sm:after:hidden",
        options.class
      ))
      .attrs({ "data-slot": "drawer-viewport", hidden: hiddenUnlessShown(drawer) })
  )
}

const popupClass = (position: DrawerPosition, variant: DrawerVariant, className: string | undefined): string =>
  cn(
    "relative flex max-h-full min-h-0 w-full min-w-0 flex-col bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-[transform,box-shadow,height,background-color] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform [--peek:calc(--spacing(6)-1px)] [--scale-base:calc(max(0,1-(var(--nested-drawers)*var(--stack-step))))] [--scale:clamp(0,calc(var(--scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--shrink:calc(1-var(--scale))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-step:0.05] before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] after:pointer-events-none after:absolute after:bg-popover data-swiping:select-none data-nested-drawer-open:overflow-hidden data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(2%*(var(--nested-drawers)-var(--stack-progress))))] data-ending-style:shadow-transparent data-starting-style:shadow-transparent data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] dark:data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(6%*(var(--nested-drawers)-var(--stack-progress))))] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
    "touch-none",
    position === "bottom" &&
      "z-1 transform-[translateY(calc(var(--keyboard-snap-offset)+var(--drawer-swipe-movement-y)))] data-ending-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] data-starting-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] row-start-2 -mb-[max(0px,calc(var(--keyboard-snap-offset)+clamp(0,1,var(--keyboard-snap-offset)/1px)*var(--drawer-swipe-movement-y,0px)))] border-t pb-[max(0px,calc(max(env(safe-area-inset-bottom,0px),var(--drawer-keyboard-inset,0px))+var(--keyboard-snap-offset)+clamp(0,1,var(--keyboard-snap-offset)/1px)*var(--drawer-swipe-movement-y,0px)))] not-data-starting-style:not-data-ending-style:transition-[transform,box-shadow,height,background-color,margin,padding] [--keyboard-snap-offset:max(0px,calc(var(--drawer-snap-point-offset,0px)-var(--drawer-keyboard-inset,0px)))] after:inset-x-0 after:top-full after:h-(--bleed) has-data-[slot=drawer-bar]:pt-2 data-ending-style:mb-0 data-starting-style:mb-0 data-ending-style:pb-0 data-starting-style:pb-0",
    position === "top" &&
      "data-starting-style:transform-[translateY(calc(-100%-var(--inset)))] data-ending-style:transform-[translateY(calc(-100%-var(--inset)))] transform-[translateY(var(--drawer-swipe-movement-y))] border-b after:inset-x-0 after:bottom-full after:h-(--bleed) has-data-[slot=drawer-bar]:pb-2",
    position === "left" &&
      "data-starting-style:transform-[translateX(calc(-100%-var(--inset)))] data-ending-style:transform-[translateX(calc(-100%-var(--inset)))] transform-[translateX(var(--drawer-swipe-movement-x))] rtl:data-starting-style:transform-[translateX(calc(100%+var(--inset)))] rtl:data-ending-style:transform-[translateX(calc(100%+var(--inset)))] w-[calc(100%-(--spacing(12)))] max-w-md border-e after:inset-y-0 after:end-full after:w-(--bleed) has-data-[slot=drawer-bar]:pe-2",
    position === "right" &&
      "transform-[translateX(var(--drawer-swipe-movement-x))] data-ending-style:transform-[translateX(calc(100%+var(--inset)))] data-starting-style:transform-[translateX(calc(100%+var(--inset)))] rtl:data-starting-style:transform-[translateX(calc(-100%-var(--inset)))] rtl:data-ending-style:transform-[translateX(calc(-100%-var(--inset)))] col-start-2 w-[calc(100%-(--spacing(12)))] max-w-md border-s after:inset-y-0 after:start-full after:w-(--bleed) has-data-[slot=drawer-bar]:ps-2",
    variant !== "straight" &&
      cn(
        position === "bottom" && "rounded-t-2xl",
        position === "top" &&
          "rounded-b-2xl **:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
        position === "left" &&
          "rounded-e-2xl **:data-[slot=drawer-footer]:rounded-ee-[calc(var(--radius-2xl)-1px)]",
        position === "right" &&
          "rounded-s-2xl **:data-[slot=drawer-footer]:rounded-es-[calc(var(--radius-2xl)-1px)]"
      ),
    variant === "default" &&
      cn(
        position === "bottom" && "before:rounded-t-[calc(var(--radius-2xl)-1px)]",
        position === "top" && "before:rounded-b-[calc(var(--radius-2xl)-1px)]",
        position === "left" && "before:rounded-e-[calc(var(--radius-2xl)-1px)]",
        position === "right" && "before:rounded-s-[calc(var(--radius-2xl)-1px)]"
      ),
    variant === "inset" &&
      "before:hidden sm:rounded-2xl sm:border sm:after:bg-transparent sm:before:rounded-[calc(var(--radius-2xl)-1px)] sm:**:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
    variant === "straight" && "[--stack-step:0]",
    (position === "bottom" || position === "top") &&
      "h-(--drawer-height,auto) [--height:max(0px,calc(var(--drawer-frontmost-height,var(--drawer-height))))] data-nested-drawer-open:h-(--height)",
    position === "bottom" &&
      "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_calc(100%-var(--inset))]",
    position === "top" &&
      "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_var(--inset)]",
    position === "left" &&
      "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))] rtl:data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))] origin-right rtl:origin-left",
    position === "right" &&
      "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))] rtl:data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))] origin-left rtl:origin-right",
    className
  )

const styleWithout = (style: string | undefined, property: string): string =>
  (style ?? "")
    .split(";")
    .filter((declaration) => declaration.trim() !== "" && declaration.slice(0, declaration.indexOf(":")).trim() !== property)
    .join(";")

const popupSelector = "[data-slot=drawer-popup]"

const swipeProgressOf = (popup: HTMLElement): number => {
  if (!popup.hasAttribute("data-swiping")) return 0
  const direction = popup.getAttribute("data-swipe-direction")
  const horizontal = direction === "left" || direction === "right"
  const movement = Number.parseFloat(
    popup.style.getPropertyValue(horizontal ? "--drawer-swipe-movement-x" : "--drawer-swipe-movement-y")
  )
  const size = horizontal ? popup.offsetWidth : popup.offsetHeight
  const along = direction === "left" || direction === "up" ? -movement : movement
  return size > 0 && along > 0 ? Math.min(along / size, 1) : 0
}

// The popup a nested drawer covers: the one it is drawn in, or the open one drawn before it.
const popupBelow = (viewport: HTMLElement): HTMLElement | null =>
  viewport.parentElement?.closest<HTMLElement>(popupSelector) ??
    Array.from(viewport.ownerDocument.querySelectorAll<HTMLElement>(`${popupSelector}[data-open]`)).findLast((popup) =>
      (popup.compareDocumentPosition(viewport) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    ) ?? null

const isHeightTransition = (animation: Animation): boolean =>
  animation instanceof CSSTransition && animation.transitionProperty === "height"

// Animates the popup's height as its class transitions it.
const animateHeight = (popup: HTMLElement, from: number, to: number): Animation | undefined => {
  const style = getComputedStyle(popup)
  const duration = Number.parseFloat(style.transitionDuration) * 1000
  if (!(duration > 0)) return undefined
  const easing = /^[\w-]+(?:\([^)]*\))?/.exec(style.transitionTimingFunction)?.[0] ?? "ease"
  return popup.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration, easing })
}

/**
 * Moves the drawer below a nested one: it comes forward as the nested one is
 * swiped (`--drawer-swipe-progress`), and takes the nested one's height and
 * goes back to its own smoothly. Its own height is `auto`, which a transition
 * can't start from or end at.
 */
const MoveDrawerBelow = Mount.make("DrawerPopup.moveDrawerBelow", {}, (viewport: HTMLElement) =>
  Effect.callback<Component.Noop>((_resume, signal) => {
    const popup = viewport.querySelector<HTMLElement>(popupSelector)
    const below = popupBelow(viewport)
    if (popup === null || below === null) return
    const setProgress = (progress: number): void => {
      const value = String(progress)
      if (below.style.getPropertyValue("--drawer-swipe-progress") !== value) {
        below.style.setProperty("--drawer-swipe-progress", value)
      }
    }
    let height = below.offsetHeight
    let stacked = below.hasAttribute("data-nested-drawer-open")
    let animation: Animation | undefined
    const mutations = new MutationObserver(() => {
      setProgress(swipeProgressOf(popup))
      const wasStacked = stacked
      stacked = below.hasAttribute("data-nested-drawer-open")
      if (stacked !== wasStacked) animation?.cancel()
      if (!below.hasAttribute("data-open") || animation?.playState === "running") return
      const next = below.offsetHeight
      // The height jumped: no transition of its own runs.
      if (next !== height && !below.getAnimations().some(isHeightTransition)) {
        animation = animateHeight(below, height, next)
      }
    })
    const sizes = new ResizeObserver(() => {
      height = below.offsetHeight
    })
    mutations.observe(popup, { attributeFilter: ["style", "data-swiping"], attributes: true })
    mutations.observe(below, { attributeFilter: ["style", "data-nested-drawer-open"], attributes: true })
    sizes.observe(below)
    signal.addEventListener("abort", () => {
      mutations.disconnect()
      sizes.disconnect()
      setProgress(0)
    })
  }))

/** What `DrawerPopup` takes. */
export interface DrawerPopupOptions extends ClassOption, PositionOption, DrawerPortalOptions {
  readonly variant?: DrawerVariant | undefined
  /** A close button in the popup's corner. */
  readonly showCloseButton?: boolean | undefined
  /** A grab bar on the edge the drawer is dragged by. */
  readonly showBar?: boolean | undefined
}

/**
 * The drawer's panel, with its backdrop and its viewport, on the edge named by
 * the drawer's `swipeDirection` (see `drawerDefaults`). `undefined` while the
 * drawer is closed, so chain with `?.`:
 * `DrawerPopup(h, drawer, { showBar: true })?.children(DrawerHeader(h, drawer).children(...))`.
 * The kit `Drawer`'s `keepMounted` prop keeps it in the document, hidden.
 *
 * Draw a nested drawer after this popup in the same `view`, not inside it, and
 * open it from the popup with a `DrawerCreateHandle`: the sections of a popup
 * are spaced by which others it holds, and one drawn inside it counts too.
 */
export const DrawerPopup = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: DrawerPopupOptions = {}) => {
  const portal = DrawerPortal(h, drawer, options)
  if (portal === undefined) return undefined
  const position = positionOf(drawer, options)
  const variant = options.variant ?? "default"
  // The kit always writes the measured height, which would stop the popup from following its content.
  const keepsHeight = drawer.nestedDrawers > 0 || drawer.transitionStatus === "ending"
  return drawer.popup(
    h.div
      .class(popupClass(position, variant, options.class))
      .attrs({ "data-slot": "drawer-popup", hidden: hiddenUnlessShown(drawer) })
      // Set before the part, so it runs last: the popup is complete, with the caller's children and the kit's style.
      .forward((popup) => {
        const { style } = popup.elementAttrs
        const viewport = DrawerViewport(h, drawer, { position, variant })
        return portal.style({
          ...popupInBodyStyle,
          // A drawer drawn inside another's popup would inherit its heights.
          "--drawer-height": "initial",
          "--drawer-frontmost-height": "initial",
          // The kit sets it on the viewport while the keyboard shows, and removes it after.
          ...(position === "bottom" ? { "--drawer-keyboard-inset": "0px" } : {})
        }).children(
          DrawerBackdrop(h, drawer),
          (drawer.nested && drawer.mounted ? viewport.onMount(MoveDrawerBelow()) : viewport).children(
            popup
              .attr("style", `${keepsHeight ? style : styleWithout(style, "--drawer-height")};--drawer-swipe-progress:0`)
              .children(
                options.showCloseButton === true &&
                  Button(h, {
                    element: drawer.close(
                      h.button.class("absolute end-2 top-2 z-1").attr("aria-label", "Close")
                    ),
                    size: "icon",
                    variant: "ghost"
                  }).children(XIcon(h)),
                options.showBar === true && DrawerBar(h, drawer, { position })
              )
          )
        )
      })
  )
}

// What the kit's `content` part writes, on an element of any tag.
const selectable = <E extends Styleable>(h: Html.H<never>, drawer: DrawerParts, element: E): E =>
  Object.entries(drawer.content(h.div).elementAttrs).reduce<Styleable>(
    (node, [name, value]) => node.attr(name as "class", value) as Styleable,
    element
  ) as E

interface SectionOptions<E> extends ClassOption {
  /** Lets a mouse drag inside it select text instead of swiping the drawer. */
  readonly allowSelection?: boolean | undefined
  /** The element to draw it with, such as `h.header`. A `<div>` unless set. */
  readonly element?: E | undefined
}

/** The top of the popup, around its title and description. Its text can't be selected unless `allowSelection`. */
export const DrawerHeader = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: SectionOptions<E> = {}
): ReturnType<E["attr"]> => {
  const allowSelection = options.allowSelection === true
  const element = (options.element ?? h.div) as E
  return styled(
    allowSelection ? selectable(h as never, drawer, element) : element,
    "drawer-header",
    "flex flex-col gap-2 p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pb-3 max-sm:pb-4",
    !allowSelection && "cursor-default",
    options.class
  )
}

/** The row of actions at the bottom. `variant: "bare"` drops the top border and the tinted background. */
export const DrawerFooter = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: SectionOptions<E> & { readonly variant?: "default" | "bare" | undefined } = {}
): ReturnType<E["attr"]> => {
  const variant = options.variant ?? "default"
  const allowSelection = options.allowSelection !== false
  const element = (options.element ?? h.div) as E
  return styled(
    allowSelection ? selectable(h as never, drawer, element) : element,
    "drawer-footer",
    "flex flex-col-reverse gap-2 px-6 pb-(--safe-area-inset-bottom,0px) sm:flex-row sm:justify-end",
    !allowSelection && "cursor-default",
    variant === "default" &&
      "border-t bg-muted/72 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+--spacing(4))]",
    variant === "bare" &&
      "in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pt-3 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+--spacing(6))]",
    options.class
  )
}

/** The heading that names the drawer. An `<h2>` unless `element` is another heading, such as `h.h3`. */
export const DrawerTitle = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: ClassOption & { readonly element?: DialogTitleElement<Msg> | undefined } = {}
) =>
  drawer.title(
    styled(options.element ?? h.h2, "drawer-title", "font-bold font-heading text-xl leading-none", options.class)
  )

/** The line under the title. Screen readers read it with the title as the drawer opens. */
export const DrawerDescription = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.description(
    h.p.class(cn("text-muted-foreground text-sm", options.class)).attr("data-slot", "drawer-description")
  )

/**
 * The drawer's content between the header and the footer. It scrolls when the
 * drawer is taller than the screen, unless `scrollable` is `false`.
 */
export const DrawerPanel = <Msg, C extends View.Children<Msg> = [], E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: ClassOption & {
    /** Tells two panels drawn by one view apart. */
    readonly key?: string | undefined
    /** Fades the edges the content overflows. On unless `false`. */
    readonly scrollFade?: boolean | undefined
    readonly scrollable?: boolean | undefined
    /** Lets a mouse drag inside it select text instead of swiping the drawer. On unless `false`. */
    readonly allowSelection?: boolean | undefined
    /** The caller's element, to give it attributes or another tag. A `<div>` unless set. */
    readonly element?: E | undefined
    readonly children?: C | undefined
  } = {}
) => {
  const allowSelection = options.allowSelection !== false
  const element = (options.element ?? h.div) as Html.H<Msg>["div"]
  const content = styled(
    allowSelection ? selectable(h as never, drawer, element) : element,
    "drawer-panel",
    "p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-header])]:pt-1 in-[[data-slot=drawer-popup]:has([data-slot=drawer-footer]:not(.border-t))]:pb-1",
    !allowSelection && "cursor-default",
    options.class
  ).children(options.children ?? [])
  if (options.scrollable === false) return content
  return ScrollArea(h, {
    key: options.key,
    class: "touch-auto *:data-[slot=scroll-area-viewport]:pb-0!",
    overscrollContain: true,
    scrollFade: options.scrollFade !== false,
    children: [content]
  })
}

/** The grab bar. `DrawerPopup` draws it with `showBar`. */
export const DrawerBar = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: ClassOption & PositionOption = {}
) => {
  const position = positionOf(drawer, options)
  const horizontal = position === "left" || position === "right"
  return h.div
    .class(cn(
      "absolute flex touch-none items-center justify-center p-3 before:rounded-full before:bg-input",
      horizontal
        ? "inset-y-0 before:h-12 before:w-1"
        : "inset-x-0 before:h-1 before:w-12",
      position === "top" && "bottom-0",
      position === "bottom" && "top-0",
      position === "left" && "end-0",
      position === "right" && "start-0",
      options.class
    ))
    .attrs({ "aria-hidden": "true", "data-slot": "drawer-bar" })
}

/** A box in the popup where a mouse drag selects text instead of swiping the drawer. */
export const DrawerContent = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.content(h.div.attr("class", cn(options.class) || undefined))

interface ElementOptions<E> extends ClassOption {
  /** The element to draw it with, instead of its own. */
  readonly element?: E | undefined
}

/**
 * A list of actions in a drawer, for a menu on a small screen. Draw it in a
 * `DrawerPanel`, with a `DrawerMenuItem` for each action.
 */
export const DrawerMenu = <Msg, E extends Styleable = Html.H<Msg>["nav"]>(
  h: Html.H<Msg>,
  options: ElementOptions<E> = {}
): ReturnType<E["attr"]> => styled((options.element ?? h.nav) as E, "drawer-menu", "-m-2 flex flex-col", options.class)

/** An element builder of `h` with the attributes a menu item writes. */
interface MenuItemElement {
  readonly elementAttrs: Readonly<Record<string, string>>
  attr(name: "class" | "data-slot" | "data-variant" | "disabled" | "type", value: string | undefined): unknown
}

/** What `DrawerMenuItem` takes. */
export interface DrawerMenuItemOptions<E> extends ElementOptions<E> {
  readonly variant?: "default" | "destructive" | undefined
  readonly disabled?: boolean | undefined
}

/**
 * An action of a `DrawerMenu`. It leaves the drawer open: for one that closes
 * it, pass `element: DrawerClose(h, drawer)`. For a link, `element: h.a.attr("href", "/x")`.
 */
export const DrawerMenuItem = <Msg, E extends MenuItemElement = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  options: DrawerMenuItemOptions<E> = {}
): ReturnType<E["attr"]> => {
  const element = (options.element ?? h.button) as E
  const attributes = [
    ["data-variant", options.variant ?? "default"],
    ["disabled", options.disabled === true ? "" : element.elementAttrs["disabled"]],
    ["type", element.elementAttrs["type"] ?? "button"]
  ] as const
  return styled(
    attributes.reduce((node, [name, value]) => node.attr(name, value) as E, element),
    "drawer-menu-item",
    "flex min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-64 data-[variant=destructive]:text-destructive-foreground sm:min-h-8 sm:text-sm [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0",
    options.class
  )
}

/** A line between the items of a `DrawerMenu`. */
export const DrawerMenuSeparator = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ElementOptions<E> = {}
): ReturnType<E["attr"]> =>
  styled((options.element ?? h.div) as E, "drawer-menu-separator", "mx-2 my-1 h-px bg-border", options.class)

/** Items of a `DrawerMenu` that belong together, under a `DrawerMenuGroupLabel`. */
export const DrawerMenuGroup = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ElementOptions<E> = {}
): ReturnType<E["attr"]> =>
  styled((options.element ?? h.div) as E, "drawer-menu-group", "flex flex-col", options.class)

/** The name of a `DrawerMenuGroup`, drawn as its first child. */
export const DrawerMenuGroupLabel = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ElementOptions<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    (options.element ?? h.div) as E,
    "drawer-menu-group-label",
    "px-2 py-1.5 font-medium text-muted-foreground text-xs",
    options.class
  )

/**
 * A menu item that opens a nested drawer, with a chevron at its end:
 * `DrawerMenuTrigger(h, DrawerCreateHandle(h, { id: "playlists", open, onPress })).children("Add to Playlist")`.
 * Draw the nested drawer after the outer `DrawerPopup`, with no `<div>` around
 * the item for it: `h.div.children(DrawerPopup(h, actions)?.children(...), playlistsDrawer)`.
 */
export const DrawerMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerTriggerParts<Msg>,
  options: DrawerTriggerOptions<Msg> = {}
) =>
  drawer
    .trigger(
      styled(
        options.element ?? h.button,
        "drawer-menu-trigger",
        "flex min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground sm:min-h-8 sm:text-sm [&_svg:not(:last-child)]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        options.class
      )
    )
    // The chevron comes after the caller's children.
    .forward((trigger) =>
      trigger.children(ChevronRightIcon(h, { class: "ms-auto -me-0.5 opacity-80 rtl:rotate-180" }))
    )

const tick = <Msg>(h: Html.H<Msg>) =>
  h.svg
    .attrs({
      fill: "none",
      height: "24",
      stroke: "currentColor",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-width": "2",
      viewBox: "0 0 24 24",
      width: "24",
      xmlns: "http://www.w3.org/2000/svg"
    })
    .children(h.path.attr("d", "M5.252 12.7 10.2 18.63 18.748 5.37"))

type MenuButton<Msg> = DialogTriggerElement<Msg>

// The kit draws the item as a `<button>`, which centres its text unless told otherwise.
const alignedToStart = <Msg>(item: MenuButton<Msg>): MenuButton<Msg> =>
  item.attr("style", ["text-align:start", item.elementAttrs["style"]].filter((style) => style !== undefined).join(";"))

/** What `DrawerMenuCheckboxItem` takes. */
export interface DrawerMenuCheckboxItemOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two checkbox items drawn by one view apart. */
  readonly key?: string | undefined
  /** `checked`, `disabled` and the form field. */
  readonly props?: CheckboxProps | undefined
  /** The message a click sends, from the value the user asked for. */
  readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
  /** `"switch"` draws a switch at the end instead of a tick at the start. */
  readonly variant?: "default" | "switch" | undefined
  /** The caller's `h.button`, to give the item attributes. The item adds `text-align: start` to its style. */
  readonly element?: MenuButton<Msg> | undefined
  /** The label. */
  readonly children?: C | undefined
}

/**
 * A menu item that is on or off. Pass the value as `props.checked` and store
 * what `onToggle` reports, and give each item in a view a `key`:
 * `DrawerMenuCheckboxItem(h, { key: "shuffle", props: { checked }, onToggle, children: ["Shuffle"] })`.
 */
export const DrawerMenuCheckboxItem = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: DrawerMenuCheckboxItemOptions<Msg, C> = {}
) =>
  KitCheckbox(h, {
    key: options.key,
    props: options.props ?? {},
    onEmit: {
      Toggled: (event: { readonly checked: boolean }) => options.onToggle?.(event)
    },
    view: (checkbox) => {
      const item = checkbox.root(
        alignedToStart(styled(
          options.element ?? h.button,
          "drawer-menu-checkbox-item",
          "grid min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
          options.variant === "switch"
            ? "grid-cols-[minmax(0,1fr)_auto] gap-4 pe-1.5"
            : "grid-cols-[1rem_minmax(0,1fr)] pe-4",
          options.class
        ))
      )
      return options.variant === "switch"
        ? item.children(
          h.span.class("wrap-anywhere col-start-1 min-w-0").children(options.children ?? []),
          checkbox
            .indicator(
              h.span.class(
                "inset-shadow-[0_1px_--theme(--color-black/4%)] col-start-2 inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(4)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(3)]"
              )
            )
            .children(
              h.span.class(
                "pointer-events-none block aspect-square h-full in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=drawer-menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=drawer-menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]"
              )
            )
        )
        : item.children(
          // Drawn while there is a tick to show, and gone while unchecked.
          (checkbox.checked || checkbox.indeterminate) &&
            checkbox.indicator(h.span.class("col-start-1")).children(tick(h)),
          h.span.class("wrap-anywhere col-start-2 min-w-0").children(options.children ?? [])
        )
    }
  })

/**
 * The `<div>` around the radio items of a kit `RadioGroup`. Draw it in the
 * group's `view`: `DrawerMenuRadioGroup(h, radioGroup).children(DrawerMenuRadioItem(...))`.
 */
export const DrawerMenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  radioGroup: DrawerMenuRadioGroupParts,
  options: ClassOption = {}
) => radioGroup.root(styled(h.div, "drawer-menu-radio-group", "flex flex-col", options.class))

/** What `DrawerMenuRadioItem` takes. */
export interface DrawerMenuRadioItemOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** The `value` of one of the group's `items`. Disable it there. */
  readonly value: string
  /** The caller's `h.button`, to give the item attributes. The item adds `text-align: start` to its style. */
  readonly element?: MenuButton<Msg> | undefined
  /** The label. */
  readonly children?: C | undefined
}

/**
 * One option of a kit `RadioGroup`, with a tick while it is picked:
 * `DrawerMenuRadioItem(h, radioGroup, { value: "artist", children: ["Artist"] })`.
 */
export const DrawerMenuRadioItem = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  radioGroup: DrawerMenuRadioGroupParts,
  options: DrawerMenuRadioItemOptions<Msg, C>
) =>
  radioGroup
    .radio({
      element: alignedToStart(styled(
        options.element ?? h.button,
        "drawer-menu-radio-item",
        "grid min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
        "grid-cols-[1rem_minmax(0,1fr)] items-center pe-4",
        options.class
      )),
      value: options.value
    })
    .children(
      radioGroup
        .indicator({
          element: h.span.class("col-start-1") as Html.Element<Msg, never, Html.EventsOf<"span">, HTMLSpanElement, "span">,
          value: options.value
        })
        ?.children(tick(h)),
      h.span.class("wrap-anywhere col-start-2 min-w-0").children(options.children ?? [])
    )
