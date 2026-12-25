// #region import
import { AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage, AvatarRoot } from "#ui/avatar"
import { Avatar } from "effect/ui/kit"
// #endregion
import type { AvatarParts } from "#ui/avatar"
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Avatar(h, {
    props: { src: "/avatars/01.png" },
    view: (avatar) =>
      AvatarRoot(h, avatar).children(
        AvatarImage(h, avatar, { alt: "User avatar" }),
        AvatarFallback(h, avatar)?.children("JD")
      )
  })
// #endregion

export const sizing = <Msg>(h: Html.H<Msg>, avatar: AvatarParts) => [
  // #region sizing
  AvatarRoot(h, avatar, { class: "[--avatar-size:--spacing(12)]" }).children("..."),

  AvatarGroup(h, { class: "[--avatar-size:--spacing(6)]" }).children("..."),

  // Every avatar below is 40px
  h.div.class("[--avatar-size:--spacing(10)]").children("...")
  // #endregion
]

export const interactive = <Msg>(h: Html.H<Msg>, avatar: AvatarParts) => [
  // #region interactive
  AvatarRoot(h, avatar, { element: h.button.attrs({ "aria-label": "Ada Lovelace", type: "button" }) }).children("..."),

  AvatarRoot(h, avatar, { element: h.a.attrs({ "aria-label": "Ada Lovelace", href: "/people/ada" }) }).children("...")
  // #endregion
]

export const fallback = <Msg>(h: Html.H<Msg>, avatar: AvatarParts) =>
  // #region fallback
  AvatarFallback(h, avatar, { class: "text-[10px]" })?.children("JD")
// #endregion

export const group = <Msg>(h: Html.H<Msg>) =>
  // #region group
  AvatarGroup(h, { class: "[--avatar-size:--spacing(12)] [--avatar-overlap:--spacing(7)]" }).children("...")
// #endregion

export const count = <Msg>(h: Html.H<Msg>) =>
  // #region count
  AvatarGroup(h).children(
    Avatar(h, { view: (avatar) => AvatarRoot(h, avatar).children("...") }),
    AvatarGroupCount(h).children("+2")
  )
// #endregion
