import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
  ComposerValue,
  getComposerText
} from "#ui/composer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: { draft: ComposerValue },
  ClickedAttach: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ draft: ComposerValue, notice: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [], notice: "" }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($, { draft }) => $.evolve({ draft: [], notice: `Sent: ${getComposerText(draft)}` }),
    ClickedAttach: ($) => $.evolve({ notice: "Attach a file" })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl flex-col gap-3").children(
      Composer(h, {
        value: model.draft,
        onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
        onSubmit: (draft) => ParticleMessage.SubmittedDraft({ draft }),
        children: (composer) => [
          ComposerInput(h, composer, {
            element: h.textarea.attr("aria-label", "Plain message"),
            placeholder: "Write a message…"
          }),
          ComposerActions(h).children(
            ComposerActionGroup(h).children(
              Button(h, { size: "icon", variant: "ghost", onPress: ParticleMessage.ClickedAttach() })
                .attr("aria-label", "Attach a file")
                .children(
                  Icon(h, "paperclip", [["path", {
                    d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"
                  }]])
                )
            ),
            ComposerActionGroup(h, { align: "end" }).children(
              Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
                .attr("aria-label", "Send message")
                .children(Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]]))
            )
          )
        ]
      }),
      h.p.class("min-h-5 text-muted-foreground text-sm").attr("role", "status").children(model.notice)
    )
})
