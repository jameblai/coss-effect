/**
 * Inline declarations for the element that shows a popup in the top layer
 * (a positioner, a dialog's portal). The popup stays where it is drawn in
 * the document, so it would take the text styles of whatever is around its
 * trigger: a table cell's `whitespace-nowrap`, an addon's `cursor-text`, a
 * heading's size and weight. These give it what a child of `<body>` has
 * instead, but for the font family, which a stylesheet's theme decides and
 * an inline style can't name. Spread them into the element's `style`, before
 * anything of the popup's own: `.style({ ...popupInBody, overflow: "visible" })`.
 */
export const popupInBody = {
  borderCollapse: "separate",
  borderSpacing: "0",
  captionSide: "top",
  cursor: "auto",
  fontSize: "1rem",
  fontStyle: "normal",
  fontVariant: "normal",
  fontWeight: "400",
  letterSpacing: "normal",
  lineHeight: "1.5",
  overflowWrap: "normal",
  textAlign: "start",
  textIndent: "0",
  textShadow: "none",
  textTransform: "none",
  textWrapStyle: "auto",
  userSelect: "auto",
  whiteSpace: "normal",
  wordBreak: "normal",
  wordSpacing: "normal"
} as const

type Edge = "left" | "top" | "right" | "bottom"

// Places an element by the edge `to` instead of the opposite one, `from`, without moving it.
const placeBy = (element: HTMLElement, from: Edge, to: Edge): void => {
  const at = element.style[from]
  if (at === "" || at === "auto") return
  const page = element.ownerDocument.documentElement
  // In the top layer it is placed in the page, whatever is around it.
  const box = element.matches(":popover-open") ? page : element.offsetParent ?? page
  const space = from === "left" || from === "right"
    ? box.clientWidth - element.offsetWidth
    : box.clientHeight - element.offsetHeight
  element.style[to] = `${space - Number.parseFloat(at)}px`
  element.style[from] = "auto"
}

/**
 * Keeps a positioner's edge at its trigger while the popup in it changes size
 * with a transition. The kit places a positioner by `left` and `top` and gives
 * it its new size at once, so above and to the left of the trigger it would
 * slide over the trigger and back: there, while it has transitions, this
 * places it by `bottom` or `right` instead.
 *
 * Call it from a `Mount` on the positioner, at the start and from a
 * `MutationObserver` on its `style` and `data-side`: a second call with nothing
 * new to place changes nothing. It returns whether the popup is `above` its
 * trigger or to the `left` of it, for the edge the popup itself is held by.
 */
export const placeByTriggerEdge = (positioner: HTMLElement): { readonly above: boolean; readonly left: boolean } => {
  const { direction, transitionDuration } = getComputedStyle(positioner)
  const side = positioner.getAttribute("data-side")
  const above = side === "top"
  const left = side === "left" || side === (direction === "rtl" ? "inline-end" : "inline-start")
  const moves = transitionDuration !== "0s"
  placeBy(positioner, above && moves ? "top" : "bottom", above && moves ? "bottom" : "top")
  placeBy(positioner, left && moves ? "left" : "right", left && moves ? "right" : "left")
  return { above, left }
}
