// #region import
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
// #endregion
import { SearchIcon } from "#lib/icons"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import { Button } from "#ui/button"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Empty(h).children(
    EmptyHeader(h).children(
      EmptyMedia(h, { variant: "icon" }).children(SearchIcon(h)),
      EmptyTitle(h).children("No data"),
      EmptyDescription(h).children("No data found")
    ),
    EmptyContent(h).children(Button(h).children("Add data"))
  )
// #endregion

export const empty = <Msg>(h: Html.H<Msg>) =>
  // #region empty
  Empty(h).children(
    EmptyHeader(h),
    EmptyContent(h)
  )
// #endregion

export const header = <Msg>(h: Html.H<Msg>) =>
  // #region header
  EmptyHeader(h).children(
    EmptyMedia(h),
    EmptyTitle(h),
    EmptyDescription(h)
  )
// #endregion

export const mediaIcon = <Msg>(h: Html.H<Msg>) =>
  // #region media-icon
  EmptyMedia(h, { variant: "icon" }).children(SearchIcon(h))
// #endregion

export const mediaAvatar = <Msg>(h: Html.H<Msg>) =>
  // #region media-avatar
  EmptyMedia(h).children(
    Avatar(h, {
      props: { src: "..." },
      view: (avatar) =>
        AvatarRoot(h, avatar).children(
          AvatarImage(h, avatar),
          AvatarFallback(h, avatar)?.children("JD")
        )
    })
  )
// #endregion

export const title = <Msg>(h: Html.H<Msg>) =>
  // #region title
  EmptyTitle(h).children("No data")
// #endregion

export const description = <Msg>(h: Html.H<Msg>) =>
  // #region description
  EmptyDescription(h).children("You do not have any notifications.")
// #endregion

export const content = <Msg>(h: Html.H<Msg>) =>
  // #region content
  EmptyContent(h).children(Button(h).children("Add Project"))
// #endregion
