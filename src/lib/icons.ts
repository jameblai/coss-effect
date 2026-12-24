import type { Html } from "effect/ui/html"

/**
 * The icons the components draw, as inline SVG with the markup of
 * lucide-react 0.555 (ISC License, Copyright (c) Lucide Contributors):
 * a 24px stroked `<svg class="lucide lucide-<name>" aria-hidden="true">`.
 * Size and colour come from classes: `XIcon(h, { class: "size-4" })`.
 */

export type IconNode = ReadonlyArray<
  readonly [
    tag: "path" | "circle" | "rect" | "line" | "polyline" | "polygon" | "ellipse",
    attributes: Readonly<Record<string, string>>
  ]
>

export interface IconOptions {
  readonly class?: string | undefined
}

/** One icon from its lucide name and nodes. The exported icons below are this, applied. */
export const Icon = <Msg>(h: Html.H<Msg>, name: string, nodes: IconNode, options: IconOptions = {}) =>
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
      "stroke-linejoin": "round"
    })
    .class("lucide", `lucide-${name}`, options.class)
    .attr("aria-hidden", "true")
    .children(nodes.map(([tag, attributes]) => h[tag].attrs(attributes)))

const arrowDownNodes: IconNode = [
  ["path", { d: "M12 5v14" }],
  ["path", { d: "m19 12-7 7-7-7" }]
]

export const ArrowDownIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "arrow-down", arrowDownNodes, options)

const checkNodes: IconNode = [
  ["path", { d: "M20 6 9 17l-5-5" }]
]

export const CheckIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "check", checkNodes, options)

const chevronDownNodes: IconNode = [
  ["path", { d: "m6 9 6 6 6-6" }]
]

export const ChevronDownIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "chevron-down", chevronDownNodes, options)

const chevronLeftNodes: IconNode = [
  ["path", { d: "m15 18-6-6 6-6" }]
]

export const ChevronLeftIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "chevron-left", chevronLeftNodes, options)

const chevronRightNodes: IconNode = [
  ["path", { d: "m9 18 6-6-6-6" }]
]

export const ChevronRightIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "chevron-right", chevronRightNodes, options)

const chevronUpNodes: IconNode = [
  ["path", { d: "m18 15-6-6-6 6" }]
]

export const ChevronUpIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "chevron-up", chevronUpNodes, options)

const chevronsUpDownNodes: IconNode = [
  ["path", { d: "m7 15 5 5 5-5" }],
  ["path", { d: "m7 9 5-5 5 5" }]
]

export const ChevronsUpDownIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "chevrons-up-down", chevronsUpDownNodes, options)

const circleAlertNodes: IconNode = [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["line", { "x1": "12", "x2": "12", "y1": "8", "y2": "12" }],
  ["line", { "x1": "12", "x2": "12.01", "y1": "16", "y2": "16" }]
]

export const CircleAlertIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "circle-alert", circleAlertNodes, options)

const circleCheckNodes: IconNode = [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["path", { d: "m9 12 2 2 4-4" }]
]

export const CircleCheckIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "circle-check", circleCheckNodes, options)

const cornerDownLeftNodes: IconNode = [
  ["path", { d: "M20 4v7a4 4 0 0 1-4 4H4" }],
  ["path", { d: "m9 10-5 5 5 5" }]
]

export const CornerDownLeftIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "corner-down-left", cornerDownLeftNodes, options)

const cornerDownRightNodes: IconNode = [
  ["path", { d: "m15 10 5 5-5 5" }],
  ["path", { d: "M4 4v7a4 4 0 0 0 4 4h12" }]
]

export const CornerDownRightIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "corner-down-right", cornerDownRightNodes, options)

const ellipsisNodes: IconNode = [
  ["circle", { cx: "12", cy: "12", r: "1" }],
  ["circle", { cx: "19", cy: "12", r: "1" }],
  ["circle", { cx: "5", cy: "12", r: "1" }]
]

export const EllipsisIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "ellipsis", ellipsisNodes, options)

const infoNodes: IconNode = [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["path", { d: "M12 16v-4" }],
  ["path", { d: "M12 8h.01" }]
]

export const InfoIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "info", infoNodes, options)

const loaderCircleNodes: IconNode = [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]
]

export const LoaderCircleIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "loader-circle", loaderCircleNodes, options)

const minusNodes: IconNode = [
  ["path", { d: "M5 12h14" }]
]

export const MinusIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "minus", minusNodes, options)

const panelLeftNodes: IconNode = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
  ["path", { d: "M9 3v18" }]
]

export const PanelLeftIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "panel-left", panelLeftNodes, options)

const plusNodes: IconNode = [
  ["path", { d: "M5 12h14" }],
  ["path", { d: "M12 5v14" }]
]

export const PlusIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "plus", plusNodes, options)

const searchNodes: IconNode = [
  ["path", { d: "m21 21-4.34-4.34" }],
  ["circle", { cx: "11", cy: "11", r: "8" }]
]

export const SearchIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "search", searchNodes, options)

const smilePlusNodes: IconNode = [
  ["path", { d: "M22 11v1a10 10 0 1 1-9-10" }],
  ["path", { d: "M8 14s1.5 2 4 2 4-2 4-2" }],
  ["line", { "x1": "9", "x2": "9.01", "y1": "9", "y2": "9" }],
  ["line", { "x1": "15", "x2": "15.01", "y1": "9", "y2": "9" }],
  ["path", { d: "M16 5h6" }],
  ["path", { d: "M19 2v6" }]
]

export const SmilePlusIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "smile-plus", smilePlusNodes, options)

const triangleAlertNodes: IconNode = [
  ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
  ["path", { d: "M12 9v4" }],
  ["path", { d: "M12 17h.01" }]
]

export const TriangleAlertIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "triangle-alert", triangleAlertNodes, options)

const xNodes: IconNode = [
  ["path", { d: "M18 6 6 18" }],
  ["path", { d: "m6 6 12 12" }]
]

export const XIcon = <Msg>(h: Html.H<Msg>, options: IconOptions = {}) =>
  Icon(h, "x", xNodes, options)
