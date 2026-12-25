import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  type ComposerItemValue,
  ComposerList,
  ComposerPopup,
  ComposerSubmit,
  ComposerToken,
  ComposerValue,
  getComposerText
} from "#ui/composer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const people = [
  { id: "alex", label: "Alex Morgan", kind: "person" },
  { id: "sam", label: "Sam Rivera", kind: "person" }
]

const teams = [
  { id: "design", label: "Design team", kind: "team" },
  { id: "engineering", label: "Engineering team", kind: "team" }
]

const actions = [
  { id: "summarize", label: "Summarize", type: "action" },
  { id: "rewrite", label: "Rewrite", type: "action" }
] as const

const triggers = [
  { character: "@", items: [...people, ...teams] },
  { character: "/", items: actions }
]

/** The icon of a suggestion, and of the token it becomes. */
const ItemIcon = <Msg>(
  h: Html.H<Msg>,
  { kind, type }: Pick<ComposerItemValue, "kind" | "type">,
  options: { readonly class?: string } = {}
) => {
  if (type === "action") {
    return Icon(h, "sparkles", [
      ["path", {
        d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
      }],
      ["path", { d: "M20 2v4" }],
      ["path", { d: "M22 4h-4" }],
      ["circle", { cx: "4", cy: "20", r: "2" }]
    ], options)
  }
  return kind === "team"
    ? Icon(h, "users-round", [
      ["path", { d: "M18 21a8 8 0 0 0-16 0" }],
      ["circle", { cx: "10", cy: "8", r: "5" }],
      ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }]
    ], options)
    : Icon(h, "user-round", [
      ["circle", { cx: "12", cy: "8", r: "5" }],
      ["path", { d: "M20 21a8 8 0 0 0-16 0" }]
    ], options)
}

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: { draft: ComposerValue }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ draft: ComposerValue, notice: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [], notice: "" }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($, { draft }) => $.evolve({ draft: [], notice: `Sent: ${getComposerText(draft)}` })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl flex-col gap-3").children(
      Composer(h, {
        value: model.draft,
        onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
        onSubmit: (draft) => ParticleMessage.SubmittedDraft({ draft }),
        triggers,
        children: (composer) => [
          ComposerInput(h, composer, {
            element: h.div.attr("aria-label", "Message"),
            placeholder: "Write a message…",
            renderToken: (h, token) => ComposerToken(h, { token, variant: "chip", icon: ItemIcon(h, token) })
          }),
          ComposerPopup(h, composer, {
            children: [ComposerList(h, composer, {
              children: (item) =>
                ComposerItem(h, composer, { value: item }).children(
                  ItemIcon(h, item, { class: "size-4 opacity-80" }),
                  h.span.class("truncate").children(item.label)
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
      }),
      h.p.class("min-h-5 text-muted-foreground text-sm").attr("role", "status").children(model.notice)
    )
})
