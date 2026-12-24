import { Effect, Queue, Schema, Stream } from "effect"
import { type Component, Mount, UiSchema, View } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Tooltip } from "effect/ui/kit"
import { type Styleable, styled } from "#lib/element"
import { placeByTriggerEdge, popupInBodyStyle } from "#lib/popup"

/** What a kit `Tooltip`'s `view` closure receives. */
export type TooltipParts = Component.Headless.Parts<typeof Tooltip>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The element the tooltip describes, a `<button>` unless `element` is an
 * `h.a` with an `href`. To give it a look, pass it to `Button`:
 * `Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me")`.
 * With several triggers, give each an `id`: `TooltipTrigger(h, tooltip, { element: h.button.id("bold") })`.
 *
 * In a container that styles its direct children, such as a `Group` or an
 * `InputGroupAddon`, call the kit's `Tooltip` around the container and return
 * the container from its `view`, instead of a `<div>` around the trigger and
 * its popup:
 * `Tooltip(h, { ..., view: (tooltip) => InputGroupAddon(h).children(TooltipTrigger(h, tooltip).children("?"), TooltipPopup(h, tooltip).children("Help")) })`.
 */
export function TooltipTrigger<Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options?: ClassOption
): ReturnType<Html.H<Msg>["button"]["attr"]>
export function TooltipTrigger<Msg, B extends View.PartTarget<"button" | "a"> & Styleable>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & { readonly element: B }
): ReturnType<B["attr"]>
export function TooltipTrigger<Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & { readonly element?: View.PartTarget<"button" | "a"> & Styleable | undefined } = {}
): unknown {
  const element = styled(options.element ?? h.button, "tooltip-trigger", options.class) as ReturnType<
    Html.H<Msg>["button"]["attr"]
  >
  return tooltip.trigger(
    // The type waits for the finished element, so one chained on the result is kept.
    element.forward((node) =>
      node.tag === "button" && node.elementAttrs["type"] === undefined ? node.attr("type", "button") : node
    )
  )
}

/** The options of a `TooltipPopup`. */
export interface TooltipPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes: what
   * `.children(...)` reaches is the content inside it.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while the tooltip is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
  /**
   * With several triggers, draws a popup of its own for each, which fades in
   * beside it. Left out, one popup slides and resizes from trigger to trigger.
   */
  readonly perTrigger?: boolean | undefined
}

/**
 * The placement of this design, for the tooltip's `props`:
 * `Tooltip(h, { props: { open, ...tooltipDefaults }, ... })`.
 */
export const tooltipDefaults = { sideOffset: 4 } as const

const TooltipPresenceMessage = UiSchema.TaggedEnum({
  OpenedTooltip: {},
  DrewFirstFrame: { popup: Schema.String },
  FinishedExit: {}
})

const finite = (animation: Animation): boolean => {
  const end = animation.effect?.getComputedTiming().endTime
  return typeof end === "number" && Number.isFinite(end)
}

// Calls `done` once the elements' own transitions have run, unless `live` says something newer took over.
const whenFinished = (elements: ReadonlyArray<Element>, live: () => boolean, done: () => void): void => {
  if (!live()) return
  const running = elements.flatMap((element) => element.getAnimations()).filter(finite)
  if (running.length === 0) return done()
  // A transition that is cancelled was replaced: wait for the one that runs now.
  Promise.all(running.map((animation) => animation.finished)).then(
    () => live() && done(),
    () => requestAnimationFrame(() => whenFinished(elements, live, done))
  )
}

// Reports the popup's first frame after an open, and the end of its transitions after a close.
const TrackTooltipPresence = Mount.makeStream(
  "TrackTooltipPresence",
  {
    args: { open: Schema.Boolean, mounted: Schema.Boolean, started: Schema.Boolean, popup: Schema.String }
  },
  (element: HTMLElement, args, changes) =>
    Stream.callback<typeof TooltipPresenceMessage.Type>((queue) => {
      let generation = 0
      const follow = ({ mounted, open, popup, started }: typeof args): void => {
        const mine = ++generation
        const live = () => mine === generation
        if (open && !started) {
          requestAnimationFrame(() => {
            if (!live()) return
            // The transition starts from the starting style once the browser has computed it. It goes here, not
            // with the render the message causes, so it is never painted.
            void getComputedStyle(element).opacity
            element.removeAttribute("data-starting-style")
            Queue.offerUnsafe(queue, TooltipPresenceMessage.DrewFirstFrame({ popup }))
          })
        } else if (!open && mounted) {
          requestAnimationFrame(() =>
            whenFinished([element], live, () => Queue.offerUnsafe(queue, TooltipPresenceMessage.FinishedExit()))
          )
        }
      }
      return Effect.acquireRelease(
        Effect.sync(() => follow(args)).pipe(
          Effect.andThen(Effect.forkScoped(Stream.runForEach(changes, (next) => Effect.sync(() => follow(next)))))
        ),
        () =>
          Effect.sync(() => {
            generation++
          })
      )
    })
)

// Overrides inline styles and returns what puts them back.
const override = (element: HTMLElement, styles: Readonly<Record<string, string>>): () => void => {
  const before = Object.keys(styles).map((name) => [name, element.style.getPropertyValue(name)] as const)
  for (const [name, value] of Object.entries(styles)) element.style.setProperty(name, value)
  return () => {
    for (const [name, value] of before) element.style.setProperty(name, value)
  }
}

interface Size {
  readonly width: string
  readonly height: string
}

const setSize = (element: HTMLElement, name: "--popup" | "--positioner", size: Size): void => {
  element.style.setProperty(`${name}-width`, size.width)
  element.style.setProperty(`${name}-height`, size.height)
}

const auto: Size = { width: "auto", height: "auto" }
const maxContent: Size = { width: "max-content", height: "max-content" }

const centerOf = (element: Element) => {
  const { height, left, top, width } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}

// Where the new trigger is from the last one: "right ", " down", "left up"...
const directionBetween = (from: Element, to: Element): string => {
  const start = centerOf(from)
  const end = centerOf(to)
  const x = end.x - start.x
  const y = end.y - start.y
  return `${x > 5 ? "right" : x < -5 ? "left" : ""} ${y > 5 ? "down" : y < -5 ? "up" : ""}`
}

const openTrigger = "[data-tooltip-trigger][data-popup-open]"

const showsAnotherPopup = (positioner: HTMLElement): boolean =>
  Array.from(document.querySelectorAll(":popover-open")).some((popover) => popover !== positioner)

/**
 * Sizes the positioner to the popup, and moves the popup from one trigger's
 * content to the next one's: it resizes, and the old content, in a
 * `data-previous` box, fades out under the new. The kit's tooltip has no part
 * for this, as its popover does.
 */
const MorphTooltip = Mount.makeStream(
  "MorphTooltip",
  {
    args: {
      open: Schema.Boolean,
      mounted: Schema.Boolean,
      triggerId: Schema.NullOr(Schema.String)
    }
  },
  (positioner: HTMLElement, args, changes) => {
    const popup = positioner.firstElementChild as HTMLElement
    const viewport = popup.firstElementChild as HTMLElement
    const currentOf = () => viewport.querySelector<HTMLElement>(":scope > [data-current]")
    let last = args
    let content = currentOf()
    let previous: HTMLElement | undefined
    let committed: Size | undefined
    let resizes = 0
    let fades = 0

    // Above and to the left of the trigger, the edge that faces it stays still while the popup resizes, so the
    // popup is held by it, and so is the positioner while it has transitions: the kit writes `left` and `top`,
    // which would slide it over the trigger and back. The gap is padding on the positioner.
    const anchor = (): void => {
      const { above, left: before } = placeByTriggerEdge(positioner)
      const { paddingBottom, paddingRight } = positioner.style
      popup.style.position = above || before ? "absolute" : ""
      popup.style.bottom = above ? paddingBottom || "0px" : ""
      popup.style.left = above ? "0px" : ""
      popup.style.right = before ? paddingRight || "0px" : ""
      popup.style.top = before ? "0px" : ""
    }

    const measure = (): Size => {
      setSize(popup, "--popup", auto)
      const restores = [
        override(popup, { position: "static", transform: "none", scale: "1" }),
        override(positioner, { "--available-width": "max-content", "--available-height": "max-content" }),
        ...(content === null ? [] : [override(content, { transition: "none" })]),
        ...(previous === undefined ? [] : [override(previous, { display: "none" })])
      ]
      setSize(positioner, "--positioner", maxContent)
      const { height, width } = getComputedStyle(popup)
      for (const restore of restores) restore()
      return { width, height }
    }

    const resize = (): Size | undefined => {
      const mine = ++resizes
      const live = () => mine === resizes
      const before = committed
      const next = committed = measure()
      setSize(positioner, "--positioner", next)
      if (before === undefined) return undefined
      setSize(popup, "--popup", before)
      requestAnimationFrame(() => {
        if (!live()) return
        setSize(popup, "--popup", next)
        whenFinished([popup], live, () => setSize(popup, "--popup", auto))
      })
      return before
    }

    const endFade = (): void => {
      fades++
      previous?.remove()
      previous = undefined
      content?.removeAttribute("data-starting-style")
      viewport.removeAttribute("data-transitioning")
      viewport.removeAttribute("data-activation-direction")
    }

    const fade = (leaving: HTMLElement, size: Size | undefined, direction: string | undefined): void => {
      if (content === null) return
      const current = content
      const outgoing = document.createElement("div")
      outgoing.setAttribute("data-previous", "true")
      outgoing.inert = true
      if (size !== undefined) setSize(outgoing, "--popup", size)
      outgoing.style.position = "absolute"
      outgoing.append(...leaving.childNodes)
      viewport.insertBefore(outgoing, current)
      previous = outgoing
      viewport.setAttribute("data-transitioning", "")
      if (direction !== undefined) viewport.setAttribute("data-activation-direction", direction)
      current.setAttribute("data-starting-style", "")
      // Reaching the starting style must not itself be a transition.
      const restore = override(current, { transition: "none" })
      void current.offsetWidth
      restore()
      const mine = fades
      const live = () => mine === fades
      requestAnimationFrame(() => {
        if (!live()) return
        current.removeAttribute("data-starting-style")
        outgoing.setAttribute("data-ending-style", "")
        requestAnimationFrame(() => whenFinished([current, outgoing], live, endFade))
      })
    }

    // The kit gives Escape to the innermost layer only. Here it closes the popup that has the focus, such as the
    // popover around a hovered button: unless the focus is on the tooltip's trigger, the key goes on to it once
    // the tooltip has closed.
    let escape: KeyboardEvent | undefined
    const onKeydown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || !last.open) return
      escape = event.target instanceof Element && event.target.closest(openTrigger) !== null ? undefined : event
    }
    const passEscapeOn = (): void => {
      const pressed = escape
      escape = undefined
      // The owner may have refused the key's close, and the tooltip closes now for another reason.
      if (popup.getAttribute("data-instant") !== "dismiss") return
      if (pressed === undefined || !pressed.defaultPrevented || !showsAnotherPopup(positioner)) return
      requestAnimationFrame(() => {
        const target = pressed.target instanceof Element && pressed.target.isConnected ? pressed.target : document.body
        target.dispatchEvent(new KeyboardEvent("keydown", pressed))
      })
    }

    const follow = (next: typeof args): void => {
      const from = last
      last = next
      const leaving = content
      content = currentOf()
      if (!next.mounted) {
        if (committed !== undefined) endFade()
        committed = undefined
        resizes++
        return
      }
      if (!next.open) {
        if (from.open) passEscapeOn()
        return
      }
      if (committed === undefined) {
        resize()
        return anchor()
      }
      if (next.triggerId === from.triggerId || leaving === null || leaving === content) return
      endFade()
      const size = resize()
      const start = from.triggerId === null ? null : document.getElementById(from.triggerId)
      const end = next.triggerId === null ? null : document.getElementById(next.triggerId)
      fade(leaving, size, start === null || end === null ? undefined : directionBetween(start, end))
    }

    return Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new MutationObserver(() => {
            if (last.mounted) anchor()
          })
          observer.observe(positioner, { attributes: true, attributeFilter: ["style", "data-side"] })
          document.addEventListener("keydown", onKeydown, { capture: true })
          follow(args)
          return observer
        }),
        (observer) =>
          Effect.sync(() => {
            observer.disconnect()
            document.removeEventListener("keydown", onKeydown, { capture: true })
            resizes++
            fades++
          })
      ).pipe(
        Effect.andThen(Effect.forkScoped(Stream.runForEach(changes, (next) => Effect.sync(() => follow(next)))))
      )
    )
  }
)

// Keeps the popup through its exit transition: the kit's tooltip only knows open and closed. `popup` names
// the popup that shows, and `drawn` is the one whose first frame has been.
//
// Keep the name "TooltipPresence": `Group` in src/ui/group.ts looks for it to tell a tooltip from its controls.
const TooltipPresence = Html.component({
  name: "TooltipPresence",
  props: Schema.Struct({ open: Schema.Boolean, popup: Schema.String }),
  model: Schema.Struct({ mounted: Schema.Boolean, drawn: Schema.NullOr(Schema.String) }),
  message: TooltipPresenceMessage,
  restore: false
}).make({
  init: ({ props }) => ({ mounted: props.open, drawn: props.open ? props.popup : null }),
  onPropsChange: (props, previous) =>
    props.open && !previous.open ? TooltipPresenceMessage.OpenedTooltip() : undefined,
  update: {
    OpenedTooltip: ($) => $.evolve({ mounted: true }),
    DrewFirstFrame: ($, { popup }) => $.evolve({ drawn: popup }),
    FinishedExit: ($) => $.props.open ? $.model : $.evolve({ mounted: false, drawn: null })
  },
  parts: (p, model) => {
    const { open, popup } = p.props
    const mounted = open || model.mounted
    const started = model.drawn === popup
    return {
      mounted,
      popup: p.part("div", (b, instant: boolean) =>
        b
          .attrs({
            "data-starting-style": open && !started && !instant ? "" : undefined,
            "data-ending-style": !open && mounted ? "" : undefined
          })
          .onMount(TrackTooltipPresence({ open, mounted, started, popup })))
    }
  }
})

/** What `TooltipPopup` returns: chain the tooltip's content to draw it. */
export interface TooltipPopupContent<Msg> {
  /** Names the popup among its siblings, where they change. */
  readonly key: (key: string) => TooltipPopupContent<Msg>
  readonly children: <const C extends View.Children<Msg>>(
    ...children: C
  ) => View.Child<Msg, View.Requirements<C[number]>>
}

/**
 * The tooltip's bubble, with the positioner that places it. Chain its
 * content: `TooltipPopup(h, tooltip).children("Helpful hint")`. Draw it
 * whether the tooltip is open or not: closed, it adds no element, once its
 * exit transition has run. Escape closes it. In a popover or a dialog, the
 * same key closes that too, unless the tooltip's trigger has the focus.
 *
 * Where it shows is the tooltip's own props: `side` (`"top"`), `align`
 * (`"center"`), `anchor` (the id of an element to place it against, the
 * trigger when left out) and `sideOffset`, which is `4` in this design:
 * spread `tooltipDefaults` into them. One tooltip serves several triggers
 * through their ids: store the `triggerId` of `RequestedOpen`, pass it back as
 * a prop, and choose the content by `tooltip.triggerId`. Tooltips below the
 * kit's `TooltipProvider` open without a delay once one of them has shown.
 */
export const TooltipPopup = <Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: TooltipPopupOptions<Msg> = {}
): TooltipPopupContent<Msg> => {
  const keepMounted = options.portalProps?.keepMounted === true
  // The kit names on its popup why a change skips its transition.
  const instant = tooltip.popup(h.div).elementAttrs["data-instant"]
  const popupName = options.perTrigger === true ? tooltip.triggerId ?? "" : ""
  const draw = (key: string | undefined): TooltipPopupContent<Msg> => ({
    key: draw,
    children: (...children) =>
      TooltipPresence(h, {
        key,
        props: { open: tooltip.open, popup: popupName },
        view: (presence) => {
          if (!presence.mounted && !keepMounted) return View.text("")
          const exiting = presence.mounted && !tooltip.open
          return tooltip
            .positioner(
              h.div
                .key(popupName)
                .class(
                  "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] data-instant:transition-none"
                )
                .attrs({
                  "data-slot": "tooltip-positioner",
                  "data-instant": instant,
                  hidden: presence.mounted ? undefined : ""
                })
                // The positioner is a popover: undo the background and the scrolling a browser gives one. Its
                // measured size is the popup's: the gap, which is padding, comes on top of it.
                .style({
                  ...popupInBodyStyle,
                  backgroundColor: "transparent",
                  overflow: "visible",
                  boxSizing: "content-box",
                  pointerEvents: tooltip.open ? undefined : "none"
                })
                // The kit hides its popover as soon as the tooltip closes.
                .forward((node) => exiting ? node.popover("manual", true) : node)
                .onMount(
                  MorphTooltip({
                    open: tooltip.open,
                    mounted: presence.mounted,
                    triggerId: tooltip.triggerId
                  })
                )
            )
            .children(
              presence
                .popup(
                  tooltip.popup(
                    styled(
                      options.element ?? h.div,
                      "tooltip-popup",
                      "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) text-balance rounded-md border bg-popover not-dark:bg-clip-padding text-popover-foreground text-xs shadow-md/5 transition-[width,height,scale,opacity] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:scale-98 data-starting-style:scale-98 data-ending-style:opacity-0 data-starting-style:opacity-0 data-instant:duration-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                      options.class
                    )
                      .attr("tabindex", "-1")
                  ),
                  instant !== undefined
                )
                .children(
                  h.div
                    .class(
                      "relative size-full overflow-clip px-(--viewport-inline-padding) py-1 [--viewport-inline-padding:--spacing(2)] data-instant:transition-none **:data-current:data-ending-style:opacity-0 **:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0 **:data-previous:data-starting-style:opacity-0 **:data-current:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:w-[calc(var(--popup-width)-2*var(--viewport-inline-padding)-2px)] **:data-previous:truncate **:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity"
                    )
                    .attrs({ "data-slot": "tooltip-viewport", "data-instant": instant })
                    .children(h.div.key(tooltip.triggerId ?? "").attr("data-current", "true").children(...children))
                )
            )
        }
      })
  })
  return draw(undefined)
}

/** Another name for `TooltipPopup`. */
export { TooltipPopup as TooltipContent }
