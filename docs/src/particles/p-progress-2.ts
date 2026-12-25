import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Progress(h, {
    props: { value: 60 },
    view: (progress) =>
      ProgressRoot(h, progress).children(
        h.div.class("flex items-center justify-between gap-2").children(
          ProgressLabel(h, progress).children("Export data"),
          ProgressValue(h, progress)
        ),
        ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
      )
  })
