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
