import {
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator
} from "#ui/combobox"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"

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
  RequestedOpenTag: {},
  RequestedCloseTag: {},
  PickedTag: { tag: Schema.NullOr(Schema.String) },
  RequestedInputValueTag: { text: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, tag: Schema.NullOr(Schema.String), text: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, tag: null, text: "" }),
  update: {
    RequestedOpenTag: ($) => $.evolve({ open: true }),
    RequestedCloseTag: ($) => $.evolve({ open: false }),
    PickedTag: ($, { tag }) => $.evolve({ tag }),
    RequestedInputValueTag: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: {
        ...comboboxDefaults,
        open: model.open,
        value: model.tag,
        inputValue: model.text,
        items: tags
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenTag(),
        RequestedClose: () => ParticleMessage.RequestedCloseTag(),
        Picked: ({ value }) => ParticleMessage.PickedTag({ tag: typeof value === "string" ? value : null }),
        RequestedInputValue: ({ inputValue }) => ParticleMessage.RequestedInputValueTag({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxInput(h, combobox).attrs({ "aria-label": "Search tags", placeholder: "e.g. feature" }),
          ComboboxPopup(h, combobox).children(
            ComboboxEmpty(h, combobox).children("No tags found."),
            ComboboxList(h, combobox, {
              children: combobox.groups.flatMap(({ items, key = "" }) => [
                ComboboxGroup(h, combobox, { group: key }).children(
                  ComboboxGroupLabel(h, combobox, { group: key }).children(key),
                  items.map(({ label, value }) => ComboboxItem(h, combobox, { value }).children(label))
                ),
                ComboboxSeparator(h, combobox)
              ])
            })
          )
        )
    })
})
