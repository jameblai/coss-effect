import { Icon, PlusIcon } from "#lib/icons"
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
    ClickedAttach: ($) => $.evolve({ notice: "Add an attachment" })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl flex-col gap-2").children(
      Composer(h, {
        layout: "adaptive",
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
                .attr("aria-label", "Add an attachment")
                .children(PlusIcon(h))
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
