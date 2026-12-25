import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteStatus
} from "#ui/autocomplete"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, makeAutocompleteFilter } from "effect/ui/kit"

const limit = 7

const tags = [
  { label: "JavaScript", value: "lang-js" },
  { label: "TypeScript", value: "lang-ts" },
  { label: "Python", value: "lang-py" },
  { label: "Java", value: "lang-java" },
  { label: "C#", value: "lang-csharp" },
  { label: "C++", value: "lang-cpp" },
  { label: "C", value: "lang-c" },
  { label: "Go", value: "lang-go" },
  { label: "Rust", value: "lang-rust" },
  { label: "Ruby", value: "lang-rb" },
  { label: "PHP", value: "lang-php" },
  { label: "Swift", value: "lang-swift" },
  { label: "Kotlin", value: "lang-kotlin" },
  { label: "Scala", value: "lang-scala" },
  { label: "Elixir", value: "lang-elixir" },
  { label: "Haskell", value: "lang-hs" },
  { label: "Dart", value: "lang-dart" },
  { label: "Objective-C", value: "lang-objc" },
  { label: "Julia", value: "lang-julia" },
  { label: "R", value: "lang-r" },
  { label: "Perl", value: "lang-perl" },
  { label: "Lua", value: "lang-lua" },
  { label: "OCaml", value: "lang-ocaml" },
  { label: "F#", value: "lang-fsharp" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenSuggestions: {},
  RequestedCloseSuggestions: {},
  UpdatedQuery: { query: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  view: (h, model) => {
    const { contains } = makeAutocompleteFilter()
    const more = tags.filter(({ label }) => contains(label, model.query.trim())).length - limit
    return Autocomplete(h, {
      props: { ...autocompleteDefaults, open: model.open, value: model.query, items: tags, limit },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenSuggestions(),
        RequestedClose: () => ParticleMessage.RequestedCloseSuggestions(),
        Updated: ({ value }) => ParticleMessage.UpdatedQuery({ query: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteInput(h, autocomplete).attrs({ "aria-label": "Search tags", placeholder: "e.g. feature" }),
          AutocompletePopup(h, autocomplete).children(
            AutocompleteEmpty(h, autocomplete).children("No tags found."),
            AutocompleteList(h, autocomplete, {
              children: autocomplete.items.map(({ label, value }) =>
                AutocompleteItem(h, autocomplete, { value }).children(label)
              )
            }),
            more > 0 && AutocompleteStatus(h, autocomplete).children(`+${more} more (keep typing to narrow down)`)
          )
        )
    })
  }
})
