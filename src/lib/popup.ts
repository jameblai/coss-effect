/**
 * The text styles of a child of `<body>`, as classes. The kit shows a popup in
 * the top layer but leaves it where it is written in the document, so it would
 * take the wrapping, case, size, weight, cursor and font of the text around
 * its trigger, such as a table cell's `whitespace-nowrap`.
 *
 * Put it first in the classes of the element the kit puts in the top layer:
 * the `portal` of a dialog, a popover, a menu or a preview card, the
 * `positioner` of a tooltip. The popup's own classes, on an element inside
 * that one, set their text styles over it:
 * `popover.portal(h.div.class(popupInBody))`.
 */
export const popupInBody =
  "cursor-auto select-auto text-wrap whitespace-normal break-normal text-start indent-0 font-sans font-normal text-base normal-case normal-nums not-italic tracking-normal text-shadow-none"

/**
 * The same as `popupInBody`, as inline declarations: what the ports wrote
 * before the classes. To be removed once no port spreads it.
 */
export const popupInBodyStyle = {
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
