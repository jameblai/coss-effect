import { Badge } from "#ui/badge"
import { CardFrame } from "#ui/card"
import { Checkbox } from "#ui/checkbox"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "#ui/table"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const projects = [
  { id: "1", name: "Website Redesign", status: "Paid", team: "Frontend Team", budget: 12500 },
  { id: "2", name: "Mobile App", status: "Unpaid", team: "Mobile Team", budget: 8750 },
  { id: "3", name: "API Integration", status: "Pending", team: "Backend Team", budget: 5200 },
  { id: "4", name: "Database Migration", status: "Paid", team: "DevOps Team", budget: 3800 },
  { id: "5", name: "User Dashboard", status: "Paid", team: "UX Team", budget: 7200 },
  { id: "6", name: "Security Audit", status: "Failed", team: "Security Team", budget: 2100 }
] as const

const statusColors = {
  Paid: "bg-emerald-500",
  Unpaid: "bg-muted-foreground/64",
  Pending: "bg-amber-500",
  Failed: "bg-red-500"
}

const dollars = new Intl.NumberFormat("en-US", { currency: "USD", maximumFractionDigits: 0, style: "currency" })

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledAll: { checked: Schema.Boolean },
  ToggledProject: { id: Schema.String, checked: Schema.Boolean }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ selected: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ selected: [] }),
  update: {
    ToggledAll: ($, { checked }) => $.evolve({ selected: checked ? projects.map(({ id }) => id) : [] }),
    ToggledProject: ($, { id, checked }) =>
      $.evolve({
        selected: checked ? [...$.model.selected, id] : $.model.selected.filter((selected) => selected !== id)
      })
  },
  view: (h, { selected }) => {
    const isAllSelected = selected.length === projects.length
    return CardFrame(h, { class: "w-full" }).children(
      Table(h, { variant: "card" }).children(
        TableHeader(h).children(
          TableRow(h).children(
            TableHead(h).children(
              Checkbox(h, {
                key: "all",
                element: h.button.attr("aria-label", "Select all"),
                props: { checked: isAllSelected, indeterminate: selected.length > 0 && !isAllSelected },
                onToggle: ({ checked }) => ParticleMessage.ToggledAll({ checked })
              })
            ),
            TableHead(h).children("Project"),
            TableHead(h).children("Status"),
            TableHead(h).children("Team"),
            TableHead(h, { class: "text-right" }).children("Budget")
          )
        ),
        TableBody(h).children(
          projects.map(({ id, name, status, team, budget }) => {
            const isSelected = selected.includes(id)
            return TableRow(h).attr("data-state", isSelected ? "selected" : undefined).children(
              TableCell(h).children(
                Checkbox(h, {
                  key: id,
                  element: h.button.attr("aria-label", `Select ${name}`),
                  props: { checked: isSelected },
                  onToggle: ({ checked }) => ParticleMessage.ToggledProject({ id, checked })
                })
              ),
              TableCell(h, { class: "font-medium" }).children(name),
              TableCell(h).children(
                Badge(h, { variant: "outline" }).children(
                  h.span.attr("aria-hidden", "true").class("size-1.5 rounded-full", statusColors[status]),
                  status
                )
              ),
              TableCell(h).children(team),
              TableCell(h, { class: "text-right" }).children(dollars.format(budget))
            )
          })
        ),
        TableFooter(h).children(
          TableRow(h).children(
            TableCell(h).attr("colspan", "4").children("Total Budget"),
            TableCell(h, { class: "text-right" }).children(
              dollars.format(projects.reduce((sum, { budget }) => sum + budget, 0))
            )
          )
        )
      )
    )
  }
})
