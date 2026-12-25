import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, styled } from "#lib/element"
import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ScrollArea as KitScrollArea, type ScrollAreaOrientation, type ScrollAreaProps } from "effect/ui/kit"

/** What the `view` closure of the kit's `ScrollArea` receives. */
export type ScrollAreaParts = Component.Headless.Parts<typeof KitScrollArea>

/**
 * A scrollbar with its thumb, for a kit `ScrollArea` composed by hand.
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
    orientation: options.orientation,
    keepMounted: options.keepMounted,
    element: styled(
      h.div,
      "scroll-area-scrollbar",
      "m-1 flex opacity-0 transition-opacity delay-300 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=horizontal]:flex-col data-hovering:opacity-100 data-scrolling:opacity-100 data-hovering:delay-0 data-scrolling:delay-0 data-hovering:duration-100 data-scrolling:duration-100",
      options.class
    ),
    thumb: styled(h.div, "scroll-area-thumb", "relative flex-1 rounded-full bg-foreground/20")
  })

/**
 * A box that scrolls, with thin scrollbars that show on hover and while
 * scrolling. Size it with `class`, and pass what scrolls as `children`:
 * `ScrollArea(h, { class: "h-64", children: [h.p("Long text")] })`.
 */
export const ScrollArea = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** Tells two scroll areas of one view apart. */
    readonly key?: string | undefined
    readonly props?: ScrollAreaProps | undefined
    /** Fades the edges the content overflows. */
    readonly scrollFade?: boolean | undefined
    /** Keeps room for the scrollbars beside the content. */
    readonly scrollbarGutter?: boolean | undefined
    /** Makes the content fill the box. */
    readonly fill?: boolean | undefined
    /** Lets the content wrap instead of scrolling sideways. On unless `false`. */
    readonly clampContentMinWidth?: boolean | undefined
    /** Keeps a scroll that reaches an edge from scrolling the page. */
    readonly overscrollContain?: boolean | undefined
    readonly children?: C | undefined
  } = {}
) =>
  KitScrollArea(h, {
    key: options.key,
    props: options.props ?? {},
    view: (scrollArea) =>
      scrollArea.root((options.element ?? h.div).class(cn("size-full min-h-0", options.class))).children(
        scrollArea
          .viewport(
            styled(
              h.div,
              "scroll-area-viewport",
              "h-full rounded-[inherit] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
              options.overscrollContain === true &&
                "data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
              options.scrollFade === true &&
                "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] [--fade-size:1.5rem]",
              options.scrollbarGutter === true && "data-has-overflow-y:pe-2.5 data-has-overflow-x:pb-2.5"
            )
          )
          .children(
            scrollArea
              .content(
                styled(
                  h.div,
                  "scroll-area-content",
                  options.fill === true && "size-full",
                  options.clampContentMinWidth !== false && "min-w-0!"
                )
              )
              .children(options.children ?? [])
          ),
        ScrollBar(h, scrollArea),
        ScrollBar(h, scrollArea, { orientation: "horizontal" }),
        scrollArea.corner(styled(h.div, "scroll-area-corner"))
      )
  })
