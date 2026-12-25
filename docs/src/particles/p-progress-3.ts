import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Progress(h, {
    props: { value: 502, max: 512, valueText: "502 / 512" },
    view: (progress) =>
      ProgressRoot(h, progress).children(
        h.div.class("flex items-center justify-between gap-2").children(
          ProgressLabel(h, progress).children("Upload"),
          ProgressValue(h, progress)
        ),
        ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
      )
  })
