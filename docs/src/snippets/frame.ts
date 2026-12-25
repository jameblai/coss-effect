// #region import
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "#ui/frame"
// #endregion
import type { Html } from "effect/ui/html"

export const usage = <Msg>(h: Html.H<Msg>) =>
  // #region usage
  Frame(h).children(
    FrameHeader(h).children(
      FrameTitle(h).children("Title"),
      FrameDescription(h).children("Description")
    ),
    FramePanel(h).children("Content"),
    FrameFooter(h).children("Footer")
  )
// #endregion

export const panel = <Msg>(h: Html.H<Msg>) =>
  // #region panel
  FramePanel(h).children("Content")
// #endregion

export const header = <Msg>(h: Html.H<Msg>) =>
  // #region header
  FrameHeader(h).children(
    FrameTitle(h).children("Title"),
    FrameDescription(h).children("Description")
  )
// #endregion

export const title = <Msg>(h: Html.H<Msg>) =>
  // #region title
  FrameTitle(h).children("Title")
// #endregion

export const description = <Msg>(h: Html.H<Msg>) =>
  // #region description
  FrameDescription(h).children("Description")
// #endregion

export const footer = <Msg>(h: Html.H<Msg>) =>
  // #region footer
  FrameFooter(h).children("Footer")
// #endregion
