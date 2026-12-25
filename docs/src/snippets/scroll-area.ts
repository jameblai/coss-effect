// #region import
import { ScrollArea } from "#ui/scroll-area"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  ScrollArea(h, {
    class: "h-64 rounded-md border",
    children: [
      h.div.class("p-4").children(
        "Just as suddenly as it had begun, the sensation stopped, leaving Alice feeling slightly disoriented. She looked around and realized that the room hadn't changed at all - it was she who had grown smaller, shrinking down to a fraction of her previous size. Alice felt herself growing larger and larger, filling up the entire room until she feared she might burst. The sensation was both thrilling and terrifying, as if she were expanding beyond the confines of her own body. She wondered if this was what it felt like to be a balloon, swelling with air until it could hold no more."
      )
    ]
  })
// #endregion

export const fill = <Msg>(h: Html.H<Msg>) =>
  // #region fill
  ScrollArea(h, {
    class: "flex-1 min-h-0",
    fill: true,
    children: [
      h.div.class("flex h-full flex-col").children(
        h.nav.children("Main items"),
        h.footer.class("mt-auto").children("Pinned footer")
      )
    ]
  })
// #endregion

export const contain = <Msg>(h: Html.H<Msg>) =>
  // #region contain
  ScrollArea(h, {
    class: "h-64",
    overscrollContain: true,
    children: [h.div.class("p-4").children("Long content")]
  })
// #endregion
