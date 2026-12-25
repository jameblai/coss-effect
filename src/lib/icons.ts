import type { ClassOption } from "#lib/element"
import type { Html } from "effect/ui/html"

/** The shapes of an icon: `[["path", { d: "M20 6 9 17l-5-5" }]]`. */
export type IconNode = ReadonlyArray<
  readonly [
    tag: "path" | "circle" | "rect" | "line" | "polyline" | "polygon" | "ellipse",
    attributes: Readonly<Record<string, string>>
  ]
>

/**
 * An icon in lucide's style, from its name and shapes: a 24px stroked `<svg>`,
 * hidden from screen readers. Size and colour it with `class`. This file holds
 * the ones the components draw: use it for any other.
 */
export const Icon = <Msg>(h: Html.H<Msg>, name: string, nodes: IconNode, options: ClassOption = {}) =>
  h.svg
    .attrs({
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    })
    .class("lucide", `lucide-${name}`, options.class)
    .children(nodes.map(([tag, attributes]) => h[tag].attrs(attributes)))

const icon = (name: string, nodes: IconNode) => <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Icon(h, name, nodes, options)

// The shapes below are from lucide 0.555 (ISC License, Copyright (c) Lucide Contributors).

export const ArrowDownIcon = icon("arrow-down", [
  ["path", { d: "M12 5v14" }],
  ["path", { d: "m19 12-7 7-7-7" }]
])

export const CheckIcon = icon("check", [
  ["path", { d: "M20 6 9 17l-5-5" }]
])

export const ChevronDownIcon = icon("chevron-down", [
  ["path", { d: "m6 9 6 6 6-6" }]
])

export const ChevronLeftIcon = icon("chevron-left", [
  ["path", { d: "m15 18-6-6 6-6" }]
])

export const ChevronRightIcon = icon("chevron-right", [
  ["path", { d: "m9 18 6-6-6-6" }]
])

export const ChevronUpIcon = icon("chevron-up", [
  ["path", { d: "m18 15-6-6-6 6" }]
])

export const ChevronsUpDownIcon = icon("chevrons-up-down", [
  ["path", { d: "m7 15 5 5 5-5" }],
  ["path", { d: "m7 9 5-5 5 5" }]
])

export const CircleAlertIcon = icon("circle-alert", [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16" }]
])

export const CircleCheckIcon = icon("circle-check", [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["path", { d: "m9 12 2 2 4-4" }]
])

export const CornerDownLeftIcon = icon("corner-down-left", [
  ["path", { d: "M20 4v7a4 4 0 0 1-4 4H4" }],
  ["path", { d: "m9 10-5 5 5 5" }]
])

export const EllipsisIcon = icon("ellipsis", [
  ["circle", { cx: "12", cy: "12", r: "1" }],
  ["circle", { cx: "19", cy: "12", r: "1" }],
  ["circle", { cx: "5", cy: "12", r: "1" }]
])

export const InfoIcon = icon("info", [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["path", { d: "M12 16v-4" }],
  ["path", { d: "M12 8h.01" }]
])

export const LoaderCircleIcon = icon("loader-circle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]
])

export const MinusIcon = icon("minus", [
  ["path", { d: "M5 12h14" }]
])

export const PanelLeftIcon = icon("panel-left", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
  ["path", { d: "M9 3v18" }]
])

export const PlusIcon = icon("plus", [
  ["path", { d: "M5 12h14" }],
  ["path", { d: "M12 5v14" }]
])

export const SearchIcon = icon("search", [
  ["path", { d: "m21 21-4.34-4.34" }],
  ["circle", { cx: "11", cy: "11", r: "8" }]
])

export const TriangleAlertIcon = icon("triangle-alert", [
  ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
  ["path", { d: "M12 9v4" }],
  ["path", { d: "M12 17h.01" }]
])

export const XIcon = icon("x", [
  ["path", { d: "M18 6 6 18" }],
  ["path", { d: "m6 6 12 12" }]
])
