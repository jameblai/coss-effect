// #region import
import { Button } from "#ui/button"
import { Group, GroupSeparator, GroupText } from "#ui/group"
// #endregion
import { Input } from "#ui/input"
import { Label } from "#ui/label"
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Group(h).children(
    Button(h).children("Button"),
    GroupSeparator(h),
    Button(h).children("Button")
  )
// #endregion

export const label = <Msg>(h: Html.H<Msg>) =>
  // #region label
  Group(h).attr("aria-label", "Media controls").children(
    Button(h, { variant: "outline" }).children("Play"),
    GroupSeparator(h),
    Button(h, { variant: "outline" }).children("Pause")
  )
// #endregion

export const group = <Msg>(h: Html.H<Msg>) =>
  // #region group
  Group(h).children(
    Button(h).children("Button 1"),
    GroupSeparator(h),
    Button(h).children("Button 2")
  )
// #endregion

export const nested = <Msg>(h: Html.H<Msg>) =>
  // #region nested
  Group(h).children(
    Group(h).children(
      Button(h).children("1"),
      GroupSeparator(h),
      Button(h).children("2")
    ),
    Group(h).children(
      Button(h).children("Previous"),
      GroupSeparator(h),
      Button(h).children("Next")
    )
  )
// #endregion

export const vertical = <Msg>(h: Html.H<Msg>) =>
  // #region vertical
  Group(h, { orientation: "vertical" }).children(
    Button(h).children("Button 1"),
    GroupSeparator(h, { props: { orientation: "horizontal" } }),
    Button(h).children("Button 2")
  )
// #endregion

export const text = <Msg>(h: Html.H<Msg>) =>
  // #region text
  Group(h).children(
    GroupText(h).children("https://"),
    GroupSeparator(h),
    Input(h).attrs({ "aria-label": "Domain", placeholder: "example.com" })
  )
// #endregion

export const textLabel = <Msg>(h: Html.H<Msg>) =>
  // #region text-label
  Group(h).children(
    GroupText(h, {
      element: Label(h).attrs({ "aria-label": "Domain", for: "domain" })
    }).children("https://"),
    GroupSeparator(h),
    Input(h).attrs({ id: "domain", placeholder: "example.com" })
  )
// #endregion
