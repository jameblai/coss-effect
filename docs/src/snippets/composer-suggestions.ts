import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Composer, ComposerInput, ComposerItem, ComposerList, ComposerPopup, ComposerToken } from "#ui/composer"
import type { ComposerItemValue, ComposerPart, ComposerParts, ComposerTrigger } from "#ui/composer"
import type { Html } from "effect/ui/html"

export const popup = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region popup
  ComposerPopup(h, composer, {
    children: [
      ComposerList(h, composer, {
        children: (item) => ComposerItem(h, composer, { value: item }).children(item.label)
      })
    ]
  })
// #endregion

// #region triggers
export const triggers: ReadonlyArray<ComposerTrigger> = [
  { character: "@", items: [{ id: "sam", label: "Sam Rivera" }] },
  { character: "/", items: [{ id: "summarize", label: "Summarize", type: "action" }] }
]
// #endregion

export const insertTrigger = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region insert-trigger
  Button(h, { element: composer.insertTrigger(h.button, "@"), size: "icon", variant: "ghost" })
    .attr("aria-label", "Mention someone")
    .children("@")
// #endregion

export const emoji = <Msg>(
  h: Html.H<Msg>,
  model: { readonly query: string },
  Message: { readonly ChangedQuery: (args: { readonly text: string }) => Msg },
  searchEmoji: (query: string) => ReadonlyArray<ComposerItemValue>
) =>
  // #region emoji
  Composer(h, {
    onQueryChange: (query) => Message.ChangedQuery({ text: query?.text ?? "" }),
    triggers: [{ character: ":", items: searchEmoji(model.query), filter: null }]
    // children: the input, the popup and the actions
  })
// #endregion

export const tokens = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region token
  ComposerInput(h, composer, {
    element: h.div.attr("aria-label", "Message"),
    renderToken: (h, token) =>
      ComposerToken(h, {
        token,
        variant: "chip",
        icon: token.kind === "team"
          ? Icon(h, "users", [
            ["circle", { cx: "10", cy: "8", r: "5" }],
            ["path", { d: "M18 21a8 8 0 0 0-16 0" }],
            ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }]
          ])
          : Icon(h, "user", [
            ["circle", { cx: "12", cy: "8", r: "5" }],
            ["path", { d: "M20 21a8 8 0 0 0-16 0" }]
          ])
      })
  })
// #endregion

// #region draft
export const draft: ReadonlyArray<ComposerPart> = [
  { type: "text", text: "Ask " },
  { type: "mention", id: "sam", label: "Sam Rivera", trigger: "@", kind: "person" },
  { type: "text", text: " to review" }
]
// #endregion

export const reset = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region reset
  Button(h, { element: composer.reset(h.button), props: { disabled: composer.isEmpty } }).children("Reset")
// #endregion
