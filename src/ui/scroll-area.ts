import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ScrollArea as KitScrollArea, type ScrollAreaOrientation, type ScrollAreaProps } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What a kit `ScrollArea`'s `view` closure receives. */
export type ScrollAreaParts = Component.Headless.Parts<typeof KitScrollArea>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A scrollbar with its thumb, for a kit `ScrollArea` drawn by hand.
 * `undefined` while its axis doesn't overflow, unless `keepMounted`.
 */
export const ScrollBar = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: ClassOption & {
    readonly orientation?: ScrollAreaOrientation | undefined
    readonly keepMounted?: boolean | undefined
  } = {}
) =>
  scrollArea.scrollbar({
    orientation: options.orientation ?? "vertical",
    keepMounted: options.keepMounted,
    element: h.div
      .class(cn(
        "m-1 flex opacity-0 transition-opacity delay-300 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=horizontal]:flex-col data-hovering:opacity-100 data-scrolling:opacity-100 data-hovering:delay-0 data-scrolling:delay-0 data-hovering:duration-100 data-scrolling:duration-100",
        options.class
      ))
      .attr("data-slot", "scroll-area-scrollbar"),
    thumb: h.div.class("relative flex-1 rounded-full bg-foreground/20").attr("data-slot", "scroll-area-thumb")
  })

export interface ScrollAreaOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two scroll areas drawn by one view apart. */
  readonly key?: string | undefined
  readonly props?: ScrollAreaProps | undefined
  /** Fades the edges the content overflows. */
  readonly scrollFade?: boolean | undefined
  /** Keeps room for the scrollbars beside the content. */
  readonly scrollbarGutter?: boolean | undefined
  /** Makes the content fill the viewport. */
  readonly fill?: boolean | undefined
  /** Lets the content shrink below its own width, so it wraps instead of scrolling sideways. On unless `false`. */
  readonly clampContentMinWidth?: boolean | undefined
  /** Stops a scroll at an edge from scrolling the page behind. */
  readonly overscrollContain?: boolean | undefined
  /**
   * The `h.div` to draw the root on, for attributes of its own:
   * `ScrollArea(h, { element: h.div.attr("data-slot", "message-list") })`.
   */
  readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  /** What scrolls. */
  readonly children?: C | undefined
}

/**
 * A scroll container with thin scrollbars that show on hover and while
 * scrolling. Size it with `class`, and pass what scrolls as `children`:
 * `ScrollArea(h, { class: "h-64", children: [h.p("Long text")] })`.
 */
export const ScrollArea = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ScrollAreaOptions<Msg, C> = {}
) =>
  KitScrollArea(h, {
    key: options.key,
    props: options.props ?? {},
    view: (scrollArea) =>
      scrollArea.root((options.element ?? h.div).class(cn("size-full min-h-0", options.class))).children(
        scrollArea
          .viewport(
            h.div
              .class(cn(
                "h-full rounded-[inherit] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                options.overscrollContain === true &&
                  "data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
                options.scrollFade === true &&
                  "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] [--fade-size:1.5rem]",
                options.scrollbarGutter === true && "data-has-overflow-y:pe-2.5 data-has-overflow-x:pb-2.5"
              ))
              .attr("data-slot", "scroll-area-viewport")
          )
          .children(
            scrollArea
              .content(
                h.div
                  .class(cn(options.fill === true && "size-full"))
                  .attr("data-slot", "scroll-area-content")
                  // Set in `forward`, which runs after the kit's own `min-width: fit-content`.
                  .forward((content) =>
                    options.clampContentMinWidth === false ? content : content.style({ minWidth: "0" })
                  )
              )
              .children(options.children ?? [])
          ),
        ScrollBar(h, scrollArea, { orientation: "vertical" }),
        ScrollBar(h, scrollArea, { orientation: "horizontal" }),
        scrollArea.corner(h.div.attr("data-slot", "scroll-area-corner"))
      )
  })
