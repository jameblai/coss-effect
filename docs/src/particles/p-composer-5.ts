import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  ComposerList,
  ComposerPopup,
  ComposerSubmit,
  type ComposerTrigger,
  ComposerValue,
  useComposerFilter
} from "#ui/composer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const people = [
  { id: "alex", label: "Álex Morgan", description: "Design" },
  { id: "sam", label: "Sam Rivera", description: "Engineering" },
  { id: "taylor", label: "Taylor Kim", description: "Product" },
  { id: "jordan", label: "Jordan Lee", description: "Marketing" },
  { id: "casey", label: "Casey Chen", description: "Support" },
  { id: "morgan", label: "Morgan Davis", description: "Operations" },
  { id: "jamie", label: "Jamie Wilson", description: "Finance" },
  { id: "riley", label: "Riley Patel", description: "Research" }
]

const { startsWith } = useComposerFilter()

const triggers: ReadonlyArray<ComposerTrigger> = [
  { character: "@", items: people, filter: (item, query) => startsWith(item.label, query) }
]

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ draft: ComposerValue }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [] }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($) => $.evolve({ draft: [] })
  },
  view: (h, model) =>
    Composer(h, {
      class: "w-full max-w-xl",
      value: model.draft,
      onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
      onSubmit: () => ParticleMessage.SubmittedDraft(),
      triggers,
      children: (composer) => [
        ComposerInput(h, composer, {
          element: h.div.attr("aria-label", "Team message"),
          placeholder: "Mention a teammate…"
        }),
        ComposerPopup(h, composer, {
          children: [ComposerList(h, composer, {
            children: (item) =>
              ComposerItem(h, composer, { value: item }).children(
                h.span.class("flex min-w-0 flex-col").children(
                  h.span.class("truncate").children(item.label),
                  h.span.class("truncate text-muted-foreground text-xs").children(item.description)
                )
              )
          })]
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h, { align: "end" }).children(
            Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
              .attr("aria-label", "Send message")
              .children(Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]]))
          )
        )
      ]
    })
})
