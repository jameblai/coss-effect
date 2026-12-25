import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  ComposerItemValue,
  ComposerList,
  ComposerPopup,
  ComposerStatus,
  ComposerSubmit,
  ComposerValue,
  useComposerFilter
} from "#ui/composer"
import { Spinner } from "#ui/spinner"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const people = [
  { id: "alex", label: "Alex Morgan", description: "Design" },
  { id: "sam", label: "Sam Rivera", description: "Engineering" },
  { id: "taylor", label: "Taylor Kim", description: "Product" }
]

const { contains } = useComposerFilter()

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: {},
  ChangedQuery: { text: Schema.NullOr(Schema.String) },
  FoundPeople: { text: Schema.String, items: Schema.Array(ComposerItemValue) }
})

// Your request goes here.
const FindPeople = Command.make(
  "FindPeople",
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.sync(() =>
      ParticleMessage.FoundPeople({
        text,
        items: people.filter(({ description, label }) => contains(label, text) || contains(description, text))
      })
    ).pipe(Effect.delay("500 millis"))
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    draft: ComposerValue,
    query: Schema.NullOr(Schema.String),
    items: Schema.Array(ComposerItemValue),
    itemsFor: Schema.String
  }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [], query: null, items: [], itemsFor: "" }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($) => $.evolve({ draft: [] }),
    ChangedQuery: ($, { text }) =>
      text === null ? $.evolve({ query: null }) : $.evolve({ query: text }).run(FindPeople.make({ text })),
    // An answer to an earlier query is left out.
    FoundPeople: ($, { items, text }) => text === $.model.query ? $.evolve({ items, itemsFor: text }) : $.model
  },
  view: (h, model) => {
    const loading = model.query !== null && model.query !== model.itemsFor
    return h.div.class("flex w-full max-w-xl flex-col gap-3").children(
      Composer(h, {
        value: model.draft,
        onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
        onSubmit: () => ParticleMessage.SubmittedDraft(),
        onQueryChange: (query) => ParticleMessage.ChangedQuery({ text: query?.text ?? null }),
        triggers: [{
          character: "@",
          items: model.items,
          itemsFor: model.itemsFor,
          filter: null,
          status: loading ? "loading" : "ready"
        }],
        children: (composer) => [
          ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message"), placeholder: "Mention someone…" }),
          ComposerPopup(h, composer, {
            element: h.div.attr("aria-busy", loading ? "true" : undefined),
            children: [
              loading &&
              ComposerStatus(h).children(
                h.span.class("flex items-center justify-between gap-2 text-muted-foreground").children(
                  "Searching...",
                  Spinner(h, { class: "size-4.5 sm:size-4" })
                )
              ),
              ComposerList(h, composer, {
                children: (item) =>
                  ComposerItem(h, composer, { value: item }).children(
                    h.span.class("min-w-0").children(
                      h.span.class("block truncate").children(item.label),
                      h.span.class("block truncate text-muted-foreground text-xs").children(item.description)
                    )
                  )
              })
            ]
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
      h.p.class("text-muted-foreground text-sm").children("Search by name or team. Try @design, or @zz for no menu.")
    )
  }
})
