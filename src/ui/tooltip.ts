import { Effect, Queue, Schema, Stream } from "effect"
import { type Component, Mount, UiSchema, View } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Tooltip } from "effect/ui/kit"
import { styled } from "#lib/element"

/** What a kit `Tooltip`'s `view` closure receives. */
export type TooltipParts = Component.Headless.Parts<typeof Tooltip>

// What `styled` reads from the caller's element.
interface Attributed {
  readonly elementAttrs: Readonly<Record<string, string>>
}

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The element the tooltip describes, a `<button>` unless `element` is an
 * `h.a` with an `href`. To give it a look, pass it to `Button`:
 * `Button(h, { element: TooltipTrigger(h, tooltip), variant: "outline" }).children("Hover me")`.
 * With several triggers, give each an `id`: `TooltipTrigger(h, tooltip, { element: h.button.id("bold") })`.
 */
export function TooltipTrigger<Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options?: ClassOption
): ReturnType<Html.H<Msg>["button"]["attr"]>
export function TooltipTrigger<Msg, B extends View.PartTarget<"button" | "a"> & Attributed>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & { readonly element: B }
): ReturnType<B["attr"]>
export function TooltipTrigger<Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: ClassOption & { readonly element?: View.PartTarget<"button" | "a"> & Attributed | undefined } = {}
): unknown {
  return tooltip.trigger(styled(options.element ?? h.button, "tooltip-trigger", options.class) as never)
}

export interface TooltipPopupOptions<Msg> extends ClassOption {
  /**
   * The caller's `h.div` for the popup itself, to give it attributes: what
   * `.children(...)` reaches is the content inside it.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while the tooltip is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
}

/**
 * The placement of this design, for the tooltip's `props`:
 * `Tooltip(h, { props: { open, ...tooltipDefaults }, ... })`.
 */
export const tooltipDefaults = { sideOffset: 4 } as const

const TooltipPresenceMessage = UiSchema.TaggedEnum({
  OpenedTooltip: {},
  DrewFirstFrame: {},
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
  { args: { open: Schema.Boolean, mounted: Schema.Boolean, started: Schema.Boolean } },
  (popup: HTMLElement, args, changes) =>
    Stream.callback<typeof TooltipPresenceMessage.Type>((queue) => {
      let generation = 0
      const follow = ({ mounted, open, started }: typeof args): void => {
        const mine = ++generation
        const live = () => mine === generation
        if (open && !started) {
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (live()) Queue.offerUnsafe(queue, TooltipPresenceMessage.DrewFirstFrame())
            })
          )
        } else if (!open && mounted) {
          requestAnimationFrame(() =>
            whenFinished([popup], live, () => Queue.offerUnsafe(queue, TooltipPresenceMessage.FinishedExit()))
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
      side: Schema.String,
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

    // Above and to the left of the trigger, the popup is held by the edge that faces it, so it grows away
    // from it. The gap is padding on the positioner.
    const anchor = (): void => {
      const rtl = getComputedStyle(positioner).direction === "rtl"
      const above = last.side === "top"
      const before = last.side === "left" || last.side === (rtl ? "inline-end" : "inline-start")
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
      if (!next.open) return
      if (committed === undefined) {
        resize()
        return anchor()
      }
      if (next.side !== from.side) anchor()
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
          observer.observe(positioner, { attributes: true, attributeFilter: ["style"] })
          follow(args)
          return observer
        }),
        (observer) =>
          Effect.sync(() => {
            observer.disconnect()
            resizes++
            fades++
          })
      ).pipe(
        Effect.andThen(Effect.forkScoped(Stream.runForEach(changes, (next) => Effect.sync(() => follow(next)))))
      )
    )
  }
)

// Keeps the popup through its exit transition: the kit's tooltip only knows open and closed.
const TooltipPresence = Html.component({
  name: "TooltipPresence",
  props: Schema.Struct({ open: Schema.Boolean }),
  model: Schema.Struct({ mounted: Schema.Boolean, started: Schema.Boolean }),
  message: TooltipPresenceMessage,
  restore: false
}).make({
  init: ({ props }) => ({ mounted: props.open, started: props.open }),
  onPropsChange: (props, previous) =>
    props.open && !previous.open ? TooltipPresenceMessage.OpenedTooltip() : undefined,
  update: {
    OpenedTooltip: ($) => $.evolve({ mounted: true }),
    DrewFirstFrame: ($) => $.evolve({ started: true }),
    FinishedExit: ($) => $.props.open ? $.model : $.evolve({ mounted: false, started: false })
  },
  parts: (p, model) => {
    const { open } = p.props
    const mounted = open || model.mounted
    const { started } = model
    return {
      mounted,
      popup: p.part("div", (b) =>
        b
          .attrs({
            "data-starting-style": open && !started ? "" : undefined,
            "data-ending-style": !open && mounted ? "" : undefined
          })
          .onMount(TrackTooltipPresence({ open, mounted, started })))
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
 * exit transition has run.
 *
 * Where it shows is the tooltip's own props: `side` (`"top"`), `align`
 * (`"center"`), `anchor` (the id of an element to place it against, the
 * trigger when left out) and `sideOffset`, which is `4` in this design:
 * spread `tooltipDefaults` into them. One tooltip serves several triggers
 * through their ids: store the `triggerId` of `RequestedOpen`, pass it back as
 * a prop, and choose the content by `tooltip.triggerId`. Tooltips below the
 * kit's `TooltipProvider` open without a delay once one of them has shown.
 *
 * The popup is drawn in place, so it inherits the text styles, the cursor and
 * `user-select` of the element around it: keep it out of styled containers.
 */
export const TooltipPopup = <Msg>(
  h: Html.H<Msg>,
  tooltip: TooltipParts,
  options: TooltipPopupOptions<Msg> = {}
): TooltipPopupContent<Msg> => {
  const keepMounted = options.portalProps?.keepMounted === true
  // The kit names on its popup why a change skips its transition.
  const instant = tooltip.popup(h.div).elementAttrs["data-instant"]
  const draw = (key: string | undefined): TooltipPopupContent<Msg> => ({
    key: draw,
    children: (...children) =>
      TooltipPresence(h, {
        key,
        props: { open: tooltip.open },
        view: (presence) => {
          if (!presence.mounted && !keepMounted) return View.text("")
          const exiting = presence.mounted && !tooltip.open
          return tooltip
            .positioner(
              h.div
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
                    side: tooltip.side,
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
                  )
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

export { TooltipPopup as TooltipContent }
