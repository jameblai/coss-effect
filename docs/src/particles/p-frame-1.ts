import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "#ui/frame"
import type { Html } from "effect/ui/html"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Frame(h, { class: "w-full" }).children(
    FrameHeader(h).children(
      FrameTitle(h).children("Section header"),
      FrameDescription(h).children("Brief description about the section")
    ),
    FramePanel(h).children(
      h.h2.class("font-semibold text-sm").children("Section title"),
      h.p.class("text-muted-foreground text-sm").children("Section description")
    ),
    FrameFooter(h).children(h.p.class("text-muted-foreground text-sm").children("Footer"))
  )
