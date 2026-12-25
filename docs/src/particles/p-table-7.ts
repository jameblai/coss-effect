import { Badge } from "#ui/badge"
import { CardFrame } from "#ui/card"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "#ui/table"
import type { Html } from "effect/ui/html"

const projects = [
  { name: "Website Redesign", status: "Paid", team: "Frontend Team", budget: "$12,500" },
  { name: "Mobile App", status: "Unpaid", team: "Mobile Team", budget: "$8,750" },
  { name: "API Integration", status: "Pending", team: "Backend Team", budget: "$5,200" },
  { name: "Database Migration", status: "Paid", team: "DevOps Team", budget: "$3,800" },
  { name: "User Dashboard", status: "Paid", team: "UX Team", budget: "$7,200" },
  { name: "Security Audit", status: "Failed", team: "Security Team", budget: "$2,100" }
] as const

const statusColors = {
  Paid: "bg-emerald-500",
  Unpaid: "bg-muted-foreground/64",
  Pending: "bg-amber-500",
  Failed: "bg-red-500"
}

export const Particle = <Msg>(h: Html.H<Msg>) =>
  CardFrame(h, { class: "w-full" }).children(
    Table(h, { variant: "card" }).children(
      TableHeader(h).children(
        TableRow(h).children(
          TableHead(h).children("Project"),
          TableHead(h).children("Status"),
          TableHead(h).children("Team"),
          TableHead(h, { class: "text-right" }).children("Budget")
        )
      ),
      TableBody(h).children(
        projects.map(({ name, status, team, budget }) =>
          TableRow(h).children(
            TableCell(h, { class: "font-medium" }).children(name),
            TableCell(h).children(
              Badge(h, { variant: "outline" }).children(
                h.span.attr("aria-hidden", "true").class("size-1.5 rounded-full", statusColors[status]),
                status
              )
            ),
            TableCell(h).children(team),
            TableCell(h, { class: "text-right" }).children(budget)
          )
        )
      ),
      TableFooter(h).children(
        TableRow(h).children(
          TableCell(h).attr("colspan", "3").children("Total Budget"),
          TableCell(h, { class: "text-right" }).children("$39,550")
        )
      )
    )
  )
