import {
  autocompleteDefaults,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteSeparator
} from "#ui/autocomplete"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"

const tags = [
  { group: "Status", label: "Open", value: "s-open" },
  { group: "Status", label: "In progress", value: "s-in-progress" },
  { group: "Status", label: "Blocked", value: "s-blocked" },
  { group: "Status", label: "Resolved", value: "s-resolved" },
  { group: "Status", label: "Closed", value: "s-closed" },
  { group: "Priority", label: "Low", value: "p-low" },
  { group: "Priority", label: "Medium", value: "p-medium" },
  { group: "Priority", label: "High", value: "p-high" },
  { group: "Priority", label: "Urgent", value: "p-urgent" },
  { group: "Team", label: "Design", value: "t-design" },
  { group: "Team", label: "Frontend", value: "t-frontend" },
  { group: "Team", label: "Backend", value: "t-backend" },
  { group: "Team", label: "DevOps", value: "t-devops" },
  { group: "Team", label: "QA", value: "t-qa" },
  { group: "Team", label: "Mobile", value: "t-mobile" },
  { group: "Team", label: "Data", value: "t-data" },
  { group: "Team", label: "Security", value: "t-security" },
  { group: "Team", label: "Platform", value: "t-platform" },
  { group: "Team", label: "Infrastructure", value: "t-infra" },
  { group: "Team", label: "Product", value: "t-product" },
  { group: "Team", label: "Marketing", value: "t-marketing" },
  { group: "Team", label: "Sales", value: "t-sales" },
  { group: "Team", label: "Support", value: "t-support" },
  { group: "Team", label: "Research", value: "t-research" },
  { group: "Team", label: "Content", value: "t-content" },
  { group: "Team", label: "Analytics", value: "t-analytics" },
  { group: "Team", label: "Operations", value: "t-operations" },
  { group: "Team", label: "Finance", value: "t-finance" },
  { group: "Team", label: "HR", value: "t-hr" },
  { group: "Team", label: "Legal", value: "t-legal" },
  { group: "Team", label: "Growth", value: "t-growth" },
  { group: "Team", label: "Partner", value: "t-partner" },
  { group: "Team", label: "Community", value: "t-community" },
  { group: "Team", label: "Docs", value: "t-docs" },
  { group: "Team", label: "Localization", value: "t-l10n" },
  { group: "Team", label: "Accessibility", value: "t-a11y" },
  { group: "Team", label: "SRE", value: "t-sre" },
  { group: "Team", label: "Release", value: "t-release" },
  { group: "Team", label: "Architecture", value: "t-architecture" },
  { group: "Team", label: "UX", value: "t-ux" },
  { group: "Team", label: "UI", value: "t-ui" },
  { group: "Team", label: "Management", value: "t-management" }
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
  view: (h, model) =>
    Autocomplete(h, {
      props: { ...autocompleteDefaults, open: model.open, value: model.query, items: tags },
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
              children: autocomplete.groups.flatMap(({ items, key = "" }) => [
                AutocompleteGroup(h, autocomplete, { group: key }).children(
                  AutocompleteGroupLabel(h, autocomplete, { group: key }).children(key),
                  items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
                ),
                AutocompleteSeparator(h, autocomplete)
              ])
            })
          )
        )
    })
})
