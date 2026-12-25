import {
  autocompleteDefaults,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteStatus
} from "#ui/autocomplete"
import { Spinner } from "#ui/spinner"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, makeAutocompleteFilter } from "effect/ui/kit"

const Movie = Schema.Struct({ id: Schema.String, title: Schema.String, year: Schema.Number })

const top100Movies: ReadonlyArray<typeof Movie.Type> = [
  { id: "1", title: "The Shawshank Redemption", year: 1994 },
  { id: "2", title: "The Godfather", year: 1972 },
  { id: "3", title: "The Dark Knight", year: 2008 },
  { id: "4", title: "The Godfather Part II", year: 1974 },
  { id: "5", title: "12 Angry Men", year: 1957 },
  { id: "8", title: "Pulp Fiction", year: 1994 },
  { id: "11", title: "Forrest Gump", year: 1994 },
  { id: "14", title: "Inception", year: 2010 }
]

// Your request goes here.
const searchMovies = (query: string) => {
  const { contains } = makeAutocompleteFilter()
  return query === "will_error"
    ? Effect.fail("Network error")
    : Effect.succeed(top100Movies.filter(({ title, year }) => contains(title, query) || contains(`${year}`, query)))
}

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenSuggestions: {},
  RequestedCloseSuggestions: {},
  UpdatedQuery: { query: Schema.String },
  SucceededSearchMovies: { movies: Schema.Array(Movie) },
  FailedSearchMovies: {}
})

// Waits for a pause in the typing. With `switch`, a new search interrupts the one before it.
const SearchMovies = Command.make(
  "SearchMovies",
  { args: { query: Schema.String }, mode: "switch" },
  ({ query }) =>
    searchMovies(query).pipe(
      Effect.delay("500 millis"),
      Effect.match({
        onSuccess: (movies) => ParticleMessage.SucceededSearchMovies({ movies }),
        onFailure: () => ParticleMessage.FailedSearchMovies()
      })
    )
)

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    movies: Schema.Array(Movie),
    status: Schema.Literals(["searching", "succeeded", "failed"])
  }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, query: "", movies: [], status: "succeeded" }),
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) =>
      query === ""
        ? $.evolve({ query, movies: [] }).run(Command.interrupt(SearchMovies))
        : $.evolve({ query, status: "searching" }).run(SearchMovies.make({ query })),
    SucceededSearchMovies: ($, { movies }) => $.evolve({ movies, status: "succeeded" }),
    FailedSearchMovies: ($) => $.evolve({ movies: [], status: "failed" })
  },
  view: (h, { movies, open, query, status }) =>
    Autocomplete(h, {
      props: {
        ...autocompleteDefaults,
        open: open && query !== "",
        value: query,
        items: movies.map(({ id, title }) => ({ label: title, value: id })),
        filter: "none"
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenSuggestions(),
        RequestedClose: () => ParticleMessage.RequestedCloseSuggestions(),
        Updated: ({ value }) => ParticleMessage.UpdatedQuery({ query: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteInput(h, autocomplete).attrs({
            "aria-label": "Search movies",
            placeholder: "e.g. Pulp Fiction or 1994"
          }),
          AutocompletePopup(h, autocomplete).attr("aria-busy", status === "searching" ? "true" : undefined).children(
            AutocompleteStatus(h, autocomplete).children(
              status === "searching"
                ? h.span.class("flex items-center justify-between gap-2 text-muted-foreground").children(
                  "Searching...",
                  Spinner(h, { class: "size-4.5 sm:size-4" })
                )
                : status === "failed"
                ? h.span.class("font-normal text-destructive text-sm").children(
                  "Failed to fetch movies. Please try again."
                )
                : movies.length === 0
                ? h.span.class("font-normal text-muted-foreground text-sm").children(
                  `Movie or year "${query}" does not exist in the Top 100 IMDb movies`
                )
                : `${movies.length} result${movies.length === 1 ? "" : "s"} found`
            ),
            AutocompleteList(h, autocomplete, {
              children: movies.map(({ id, title, year }) =>
                AutocompleteItem(h, autocomplete, { value: id }).children(
                  h.div.class("flex w-full flex-col gap-1").children(
                    h.div.class("font-medium").children(title),
                    h.div.class("text-muted-foreground text-xs").children(`${year}`)
                  )
                )
              )
            })
          )
        )
    })
})
