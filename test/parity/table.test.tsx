import { Badge as CossBadge } from "@coss/ui/components/badge"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { Frame as CossFrame } from "@coss/ui/components/frame"
import {
  Table as CossTable,
  TableBody as CossTableBody,
  TableCaption as CossTableCaption,
  TableCell as CossTableCell,
  TableFooter as CossTableFooter,
  TableHead as CossTableHead,
  TableHeader as CossTableHeader,
  TableRow as CossTableRow
} from "@coss/ui/components/table"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  CardFrame as CossCardFrame,
  CardFrameFooter as CossCardFrameFooter,
  CardFrameHeader as CossCardFrameHeader,
  CardFrameTitle as CossCardFrameTitle
} from "@coss/ui/components/card"
import { FrameFooter as CossFrameFooter } from "@coss/ui/components/frame"
import {
  Pagination as CossPagination,
  PaginationContent as CossPaginationContent,
  PaginationItem as CossPaginationItem,
  PaginationNext as CossPaginationNext,
  PaginationPrevious as CossPaginationPrevious
} from "@coss/ui/components/pagination"
import {
  Select as CossSelect,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import type { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"
import { ChevronUpIcon as LucideChevronUp } from "lucide-react"
import { describe, expect, it } from "vitest"
import { Badge } from "#ui/badge"
import { ChevronUpIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { CardFrame, CardFrameFooter, CardFrameHeader, CardFrameTitle } from "#ui/card"
import { Checkbox } from "#ui/checkbox"
import { Frame, FrameFooter } from "#ui/frame"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "#ui/pagination"
import { selectDefaults, SelectTrigger, SelectValue } from "#ui/select"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableVariant
} from "#ui/table"
import { parity } from "../support/parity.tsx"

const projects = [
  { name: "Website Redesign", status: "Paid", dot: "bg-emerald-500", team: "Frontend Team", budget: "$12,500" },
  { name: "Mobile App", status: "Unpaid", dot: "bg-muted-foreground/64", team: "Mobile Team", budget: "$8,750" },
  { name: "API Integration", status: "Pending", dot: "bg-amber-500", team: "Backend Team", budget: "$5,200" },
  { name: "Security Audit", status: "Failed", dot: "bg-red-500", team: "Security Team", budget: "$2,100" }
] as const

const ReferenceProjects = ({ variant, caption }: { variant?: TableVariant; caption?: boolean }) => (
  <CossTable {...(variant === undefined ? {} : { variant })}>
    {caption === true && <CossTableCaption>A list of current projects.</CossTableCaption>}
    <CossTableHeader>
      <CossTableRow>
        <CossTableHead>Project</CossTableHead>
        <CossTableHead>Status</CossTableHead>
        <CossTableHead>Team</CossTableHead>
        <CossTableHead className="text-right">Budget</CossTableHead>
      </CossTableRow>
    </CossTableHeader>
    <CossTableBody>
      {projects.map((project) => (
        <CossTableRow key={project.name}>
          <CossTableCell className="font-medium">{project.name}</CossTableCell>
          <CossTableCell>
            <CossBadge variant="outline">
              <span aria-hidden="true" className={`size-1.5 rounded-full ${project.dot}`} />
              {project.status}
            </CossBadge>
          </CossTableCell>
          <CossTableCell>{project.team}</CossTableCell>
          <CossTableCell className="text-right">{project.budget}</CossTableCell>
        </CossTableRow>
      ))}
    </CossTableBody>
    <CossTableFooter>
      <CossTableRow>
        <CossTableCell colSpan={3}>Total Budget</CossTableCell>
        <CossTableCell className="text-right">$28,550</CossTableCell>
      </CossTableRow>
    </CossTableFooter>
  </CossTable>
)

const effectProjects = (h: Html.H<never>, variant?: TableVariant, caption?: boolean) =>
  Table(h, { variant }).children(
    caption === true && TableCaption(h).children("A list of current projects."),
    TableHeader(h).children(
      TableRow(h).children(
        TableHead(h).children("Project"),
        TableHead(h).children("Status"),
        TableHead(h).children("Team"),
        TableHead(h, { class: "text-right" }).children("Budget")
      )
    ),
    TableBody(h).children(
      projects.map((project) =>
        TableRow(h).children(
          TableCell(h, { class: "font-medium" }).children(project.name),
          TableCell(h).children(
            Badge(h, { variant: "outline" }).children(
              h.span.attr("aria-hidden", "true").class(`size-1.5 rounded-full ${project.dot}`),
              project.status
            )
          ),
          TableCell(h).children(project.team),
          TableCell(h, { class: "text-right" }).children(project.budget)
        )
      )
    ),
    TableFooter(h).children(
      TableRow(h).children(
        TableCell(h).attr("colspan", "3").children("Total Budget"),
        TableCell(h, { class: "text-right" }).children("$28,550")
      )
    )
  )

describe("table", () => {
  it("p-table-1: default, with caption, header, body and footer", async () => {
    const result = await parity({
      reference: <ReferenceProjects caption />,
      effect: (h) => effectProjects(h, undefined, true)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("default variant, explicit, without caption", async () => {
    const result = await parity({
      reference: <ReferenceProjects variant="default" />,
      effect: (h) => effectProjects(h, "default")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-table-2: card variant in a frame", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <ReferenceProjects variant="card" />
        </CossFrame>
      ),
      effect: (h) => Frame(h, { class: "w-full" }).children(effectProjects(h, "card"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("card variant with a caption", async () => {
    const result = await parity({
      reference: <ReferenceProjects caption variant="card" />,
      effect: (h) => effectProjects(h, "card", true)
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  // A static `role="checkbox"` box on both sides: the table's `has-[[role=checkbox]]` columns, without a checkbox's own differences.
  for (const variant of ["default", "card"] as const) {
    it(`p-table-3: selected rows and a checkbox column, ${variant}`, async () => {
      const rows = [
        { name: "Website Redesign", selected: true },
        { name: "Mobile App", selected: false },
        { name: "API Integration", selected: true }
      ]
      const box = "inline-block size-4 rounded border"
      const result = await parity({
        reference: (
          <CossTable variant={variant}>
            <CossTableHeader>
              <CossTableRow>
                <CossTableHead>
                  <span aria-checked="mixed" aria-label="Select all" className={box} role="checkbox" />
                </CossTableHead>
                <CossTableHead>Project</CossTableHead>
                <CossTableHead>
                  <div className="text-right">Budget</div>
                </CossTableHead>
              </CossTableRow>
            </CossTableHeader>
            <CossTableBody>
              {rows.map((row) => (
                <CossTableRow data-state={row.selected ? "selected" : undefined} key={row.name}>
                  <CossTableCell>
                    <span aria-checked={row.selected} aria-label="Select row" className={box} role="checkbox" />
                  </CossTableCell>
                  <CossTableCell>
                    <div className="font-medium">{row.name}</div>
                  </CossTableCell>
                  <CossTableCell>
                    <div className="text-right">$1,000</div>
                  </CossTableCell>
                </CossTableRow>
              ))}
              <CossTableRow>
                <CossTableCell className="h-24 text-center" colSpan={3}>
                  No more results.
                </CossTableCell>
              </CossTableRow>
            </CossTableBody>
            <CossTableFooter>
              <CossTableRow>
                <CossTableCell colSpan={2}>Total</CossTableCell>
                <CossTableCell className="text-right">$3,000</CossTableCell>
              </CossTableRow>
            </CossTableFooter>
          </CossTable>
        ),
        effect: (h) =>
          Table(h, { variant }).children(
            TableHeader(h).children(
              TableRow(h).children(
                TableHead(h).children(
                  h.span.attrs({ "aria-checked": "mixed", "aria-label": "Select all", class: box, role: "checkbox" })
                ),
                TableHead(h).children("Project"),
                TableHead(h).children(h.div.class("text-right").children("Budget"))
              )
            ),
            TableBody(h).children(
              rows.map((row) =>
                TableRow(h).attr("data-state", row.selected ? "selected" : undefined).children(
                  TableCell(h).children(
                    h.span.attrs({
                      "aria-checked": row.selected ? "true" : "false",
                      "aria-label": "Select row",
                      class: box,
                      role: "checkbox"
                    })
                  ),
                  TableCell(h).children(h.div.class("font-medium").children(row.name)),
                  TableCell(h).children(h.div.class("text-right").children("$1,000"))
                )
              ),
              TableRow(h).children(
                TableCell(h, { class: "h-24 text-center" }).attr("colspan", "3").children("No more results.")
              )
            ),
            TableFooter(h).children(
              TableRow(h).children(
                TableCell(h).attr("colspan", "2").children("Total"),
                TableCell(h, { class: "text-right" }).children("$3,000")
              )
            )
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  it("p-table-3 with real checkboxes, card in a frame", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <CossTable variant="card">
            <CossTableHeader>
              <CossTableRow>
                <CossTableHead>
                  <CossCheckbox aria-label="Select all" checked={false} indeterminate />
                </CossTableHead>
                <CossTableHead>Project</CossTableHead>
              </CossTableRow>
            </CossTableHeader>
            <CossTableBody>
              <CossTableRow data-state="selected">
                <CossTableCell>
                  <CossCheckbox aria-label="Select row" checked />
                </CossTableCell>
                <CossTableCell>Website Redesign</CossTableCell>
              </CossTableRow>
              <CossTableRow>
                <CossTableCell>
                  <CossCheckbox aria-label="Select row" checked={false} />
                </CossTableCell>
                <CossTableCell>Mobile App</CossTableCell>
              </CossTableRow>
            </CossTableBody>
          </CossTable>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full" }).children(
          Table(h, { variant: "card" }).children(
            TableHeader(h).children(
              TableRow(h).children(
                TableHead(h).children(
                  Checkbox(h, {
                    key: "all",
                    props: { checked: false, indeterminate: true },
                    element: h.button.attr("aria-label", "Select all")
                  })
                ),
                TableHead(h).children("Project")
              )
            ),
            TableBody(h).children(
              TableRow(h).attr("data-state", "selected").children(
                TableCell(h).children(
                  Checkbox(h, { key: "one", props: { checked: true }, element: h.button.attr("aria-label", "Select row") })
                ),
                TableCell(h).children("Website Redesign")
              ),
              TableRow(h).children(
                TableCell(h).children(
                  Checkbox(h, { key: "two", props: { checked: false }, element: h.button.attr("aria-label", "Select row") })
                ),
                TableCell(h).children("Mobile App")
              )
            )
          )
        )
    })
    expect(result.design).toEqual([])
    // The kit draws a checkbox as a <button> where coss draws a <span>: what is left is that tag's own
    // appearance and text-align, and the vertical-align with which #ui/checkbox keeps the row's height.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: appearance "none" is "button"",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: text-align "left" is "center"",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: vertical-align "baseline" is "1px"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: appearance "none" is "button"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: text-align "start" is "center"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: vertical-align "baseline" is "1px"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: appearance "none" is "button"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: text-align "start" is "center"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: tag <span> is <button>",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: id "(generated)" is (absent)",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: style cursor (absent) is "inherit"",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: style vertical-align (absent) is "1px"",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: tabindex "0" is (absent)",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox: type (absent) is "button"",
        "frame > table-container > table > table-header > table-row > table-head[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: tag <span> is <button>",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: id "(generated)" is (absent)",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: style cursor (absent) is "inherit"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: style vertical-align (absent) is "1px"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: tabindex "0" is (absent)",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: type (absent) is "button"",
        "frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: tag <span> is <button>",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: id "(generated)" is (absent)",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: style cursor (absent) is "inherit"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: style vertical-align (absent) is "1px"",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: tabindex "0" is (absent)",
        "frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("the container drawn by the caller's element", async () => {
    const result = await parity({
      reference: (
        <CossTable className="table-fixed" render={<section className="rounded-lg border" />} variant="card">
          <CossTableBody>
            <CossTableRow>
              <CossTableCell>One</CossTableCell>
            </CossTableRow>
          </CossTableBody>
        </CossTable>
      ),
      effect: (h) =>
        Table(h, { class: "table-fixed", element: h.section.class("rounded-lg border"), variant: "card" }).children(
          TableBody(h).children(TableRow(h).children(TableCell(h).children("One")))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("attributes chained on Table land on the table", async () => {
    const result = await parity({
      reference: (
        <CossTable aria-label="Projects" id="projects">
          <CossTableBody>
            <CossTableRow>
              <CossTableCell>One</CossTableCell>
            </CossTableRow>
          </CossTableBody>
        </CossTable>
      ),
      effect: (h) =>
        Table(h).attrs({ "aria-label": "Projects", id: "projects" }).children(
          TableBody(h).children(TableRow(h).children(TableCell(h).children("One")))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  const projects = [
    { name: "Website Redesign", status: "Paid", dot: "bg-emerald-500", budget: "$12,500" },
    { name: "Mobile App", status: "Unpaid", dot: "bg-muted-foreground/64", budget: "$8,750", selected: true },
    { name: "Security Audit", status: "Failed", dot: "bg-red-500", budget: "$2,100" }
  ]
  const cossProjects = (
    <CossTable className="w-full" variant="card">
      <CossTableHeader>
        <CossTableRow>
          <CossTableHead>Project</CossTableHead>
          <CossTableHead>Status</CossTableHead>
          <CossTableHead className="text-right">Budget</CossTableHead>
        </CossTableRow>
      </CossTableHeader>
      <CossTableBody>
        {projects.map((project) => (
          <CossTableRow data-state={project.selected ? "selected" : undefined} key={project.name}>
            <CossTableCell className="font-medium">{project.name}</CossTableCell>
            <CossTableCell>
              <CossBadge variant="outline">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${project.dot}`} />
                {project.status}
              </CossBadge>
            </CossTableCell>
            <CossTableCell className="text-right">{project.budget}</CossTableCell>
          </CossTableRow>
        ))}
      </CossTableBody>
      <CossTableFooter>
        <CossTableRow>
          <CossTableCell colSpan={2}>Total Budget</CossTableCell>
          <CossTableCell className="text-right">$23,350</CossTableCell>
        </CossTableRow>
      </CossTableFooter>
    </CossTable>
  )
  const projectTable = (h: Html.H<never>) =>
    Table(h, { class: "w-full", variant: "card" }).children(
      TableHeader(h).children(
        TableRow(h).children(
          TableHead(h).children("Project"),
          TableHead(h).children("Status"),
          TableHead(h, { class: "text-right" }).children("Budget")
        )
      ),
      TableBody(h).children(
        projects.map((project) =>
          TableRow(h).attr("data-state", project.selected ? "selected" : undefined).children(
            TableCell(h, { class: "font-medium" }).children(project.name),
            TableCell(h).children(
              Badge(h, { variant: "outline" }).children(
                h.span.attr("aria-hidden", "true").class(`size-1.5 rounded-full ${project.dot}`),
                project.status
              )
            ),
            TableCell(h, { class: "text-right" }).children(project.budget)
          )
        )
      ),
      TableFooter(h).children(
        TableRow(h).children(
          TableCell(h).attr("colspan", "2").children("Total Budget"),
          TableCell(h, { class: "text-right" }).children("$23,350")
        )
      )
    )

  it("p-table-5: card variant with badges and a footer", async () => {
    const result = await parity({ reference: cossProjects, effect: projectTable })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-table-6: selectable rows with badges and a footer, in a card frame", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full">
          <CossTable variant="card">
            <CossTableHeader>
              <CossTableRow>
                <CossTableHead>
                  <CossCheckbox aria-label="Select all" checked={false} indeterminate />
                </CossTableHead>
                <CossTableHead>Project</CossTableHead>
                <CossTableHead>Status</CossTableHead>
                <CossTableHead>
                  <div className="text-right">Budget</div>
                </CossTableHead>
              </CossTableRow>
            </CossTableHeader>
            <CossTableBody>
              {projects.map((project) => (
                <CossTableRow data-state={project.selected ? "selected" : undefined} key={project.name}>
                  <CossTableCell>
                    <CossCheckbox aria-label="Select row" checked={project.selected === true} />
                  </CossTableCell>
                  <CossTableCell>
                    <div className="font-medium">{project.name}</div>
                  </CossTableCell>
                  <CossTableCell>
                    <CossBadge variant="outline">
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${project.dot}`} />
                      {project.status}
                    </CossBadge>
                  </CossTableCell>
                  <CossTableCell>
                    <div className="text-right">{project.budget}</div>
                  </CossTableCell>
                </CossTableRow>
              ))}
            </CossTableBody>
            <CossTableFooter>
              <CossTableRow>
                <CossTableCell colSpan={3}>Total Budget</CossTableCell>
                <CossTableCell className="text-right">$23,350</CossTableCell>
              </CossTableRow>
            </CossTableFooter>
          </CossTable>
        </CossCardFrame>
      ),
      effect: (h) => {
        const checkbox = (name: string, props: { readonly checked: boolean; readonly indeterminate?: boolean }) =>
          Checkbox(h, {
            key: name,
            props,
            element: h.button.attr("aria-label", name === "all" ? "Select all" : "Select row")
          })
        return CardFrame(h, { class: "w-full" }).children(
          Table(h, { variant: "card" }).children(
            TableHeader(h).children(
              TableRow(h).children(
                TableHead(h).children(checkbox("all", { checked: false, indeterminate: true })),
                TableHead(h).children("Project"),
                TableHead(h).children("Status"),
                TableHead(h).children(h.div.class("text-right").children("Budget"))
              )
            ),
            TableBody(h).children(
              projects.map((project) =>
                TableRow(h).attr("data-state", project.selected ? "selected" : undefined).children(
                  TableCell(h).children(checkbox(project.name, { checked: project.selected === true })),
                  TableCell(h).children(h.div.class("font-medium").children(project.name)),
                  TableCell(h).children(
                    Badge(h, { variant: "outline" }).children(
                      h.span.attr("aria-hidden", "true").class(`size-1.5 rounded-full ${project.dot}`),
                      project.status
                    )
                  ),
                  TableCell(h).children(h.div.class("text-right").children(project.budget))
                )
              )
            ),
            TableFooter(h).children(
              TableRow(h).children(
                TableCell(h).attr("colspan", "3").children("Total Budget"),
                TableCell(h, { class: "text-right" }).children("$23,350")
              )
            )
          )
        )
      }
    })
    expect(result.design).toEqual([])
    // The checkboxes alone, for the same reasons as in p-table-3.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: appearance "none" is "button"",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: text-align "left" is "center"",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: vertical-align "baseline" is "1px"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: appearance "none" is "button"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: text-align "start" is "center"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: vertical-align "baseline" is "1px"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: appearance "none" is "button"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: text-align "start" is "center"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: vertical-align "baseline" is "1px"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: appearance "none" is "button"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: text-align "start" is "center"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: tag <span> is <button>",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: id "(generated)" is (absent)",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: style cursor (absent) is "inherit"",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: style vertical-align (absent) is "1px"",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: tabindex "0" is (absent)",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox: type (absent) is "button"",
        "card-frame > table-container > table > table-header > table-row > table-head[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: tag <span> is <button>",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: id "(generated)" is (absent)",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: style cursor (absent) is "inherit"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: style vertical-align (absent) is "1px"",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: tabindex "0" is (absent)",
        "card-frame > table-container > table > table-body > table-row[1] > table-cell[1] > checkbox: type (absent) is "button"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: tag <span> is <button>",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: id "(generated)" is (absent)",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: style cursor (absent) is "inherit"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: style vertical-align (absent) is "1px"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: tabindex "0" is (absent)",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox: type (absent) is "button"",
        "card-frame > table-container > table > table-body > table-row[2] > table-cell[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: tag <span> is <button>",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: id "(generated)" is (absent)",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: style cursor (absent) is "inherit"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: style vertical-align (absent) is "1px"",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: tabindex "0" is (absent)",
        "card-frame > table-container > table > table-body > table-row[3] > table-cell[1] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("p-table-7: in a card frame, alone", async () => {
    const result = await parity({
      reference: <CossCardFrame className="w-full">{cossProjects}</CossCardFrame>,
      effect: (h) => CardFrame(h, { class: "w-full" }).children(projectTable(h))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-table-8: in a card frame, between a header and a footer", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full">
          <CossCardFrameHeader>
            <CossCardFrameTitle>Projects</CossCardFrameTitle>
          </CossCardFrameHeader>
          {cossProjects}
          <CossCardFrameFooter className="p-2">Footer</CossCardFrameFooter>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "w-full" }).children(
          CardFrameHeader(h).children(CardFrameTitle(h).children("Projects")),
          projectTable(h),
          CardFrameFooter(h, { class: "p-2" }).children("Footer")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-table-4: a sorted column, fixed widths, a select and pagination in the frame's footer", async () => {
    const ranges = [{ label: "1-10", value: "1" }, { label: "11-15", value: "2" }]
    const sorter = "flex h-full cursor-pointer select-none items-center justify-between gap-2"
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <CossTable className="table-fixed" variant="card">
            <CossTableHeader>
              <CossTableRow className="hover:bg-transparent">
                <CossTableHead aria-sort="ascending" style={{ width: "80px" }}>
                  <div className={sorter} role="button" tabIndex={0}>
                    Flight
                    <LucideChevronUp aria-hidden="true" className="size-4 shrink-0 opacity-80" />
                  </div>
                </CossTableHead>
                <CossTableHead style={{ width: "180px" }}>
                  <div className={sorter} role="button" tabIndex={0}>
                    Destination
                  </div>
                </CossTableHead>
              </CossTableRow>
            </CossTableHeader>
            <CossTableBody>
              <CossTableRow>
                <CossTableCell>
                  <div className="font-medium font-mono text-muted-foreground">AA123</div>
                </CossTableCell>
                <CossTableCell>
                  <CossBadge className="font-normal tabular-nums" size="lg" variant="outline">T4</CossBadge>
                </CossTableCell>
              </CossTableRow>
            </CossTableBody>
          </CossTable>
          <CossFrameFooter className="p-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <p className="text-muted-foreground text-sm">Viewing</p>
                <CossSelect items={ranges} value="1">
                  <CossSelectTrigger aria-label="Select result range" className="w-fit min-w-none" size="sm">
                    <CossSelectValue />
                  </CossSelectTrigger>
                </CossSelect>
              </div>
              <CossPagination className="justify-end">
                <CossPaginationContent>
                  <CossPaginationItem>
                    <CossPaginationPrevious
                      className="sm:*:[svg]:hidden"
                      render={<CossButton disabled size="sm" variant="outline" />}
                    />
                  </CossPaginationItem>
                  <CossPaginationItem>
                    <CossPaginationNext
                      className="sm:*:[svg]:hidden"
                      render={<CossButton size="sm" variant="outline" />}
                    />
                  </CossPaginationItem>
                </CossPaginationContent>
              </CossPagination>
            </div>
          </CossFrameFooter>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full" }).children(
          Table(h, { class: "table-fixed", variant: "card" }).children(
            TableHeader(h).children(
              TableRow(h, { class: "hover:bg-transparent" }).children(
                TableHead(h).attr("aria-sort", "ascending").style({ width: "80px" }).children(
                  h.div.class(sorter).attrs({ role: "button", tabindex: "0" }).children(
                    "Flight",
                    ChevronUpIcon(h, { class: "size-4 shrink-0 opacity-80" })
                  )
                ),
                TableHead(h).style({ width: "180px" }).children(
                  h.div.class(sorter).attrs({ role: "button", tabindex: "0" }).children("Destination")
                )
              )
            ),
            TableBody(h).children(
              TableRow(h).children(
                TableCell(h).children(h.div.class("font-medium font-mono text-muted-foreground").children("AA123")),
                TableCell(h).children(
                  Badge(h, { class: "font-normal tabular-nums", size: "lg", variant: "outline" }).children("T4")
                )
              )
            )
          ),
          FrameFooter(h, { class: "p-2" }).children(
            h.div.class("flex items-center justify-between gap-2").children(
              h.div.class("flex items-center gap-2 whitespace-nowrap").children(
                h.p.class("text-muted-foreground text-sm").children("Viewing"),
                Select(h, {
                  props: { ...selectDefaults, items: ranges, open: false, value: "1" },
                  onEmit: () => undefined,
                  view: (select) =>
                    SelectTrigger(h, select, { class: "w-fit min-w-none", size: "sm" })
                      .attr("aria-label", "Select result range")
                      .children(SelectValue(h, select))
                })
              ),
              Pagination(h, { class: "justify-end" }).children(
                PaginationContent(h).children(
                  PaginationItem(h).children(
                    PaginationPrevious(h, {
                      class: "sm:*:[svg]:hidden",
                      element: Button(h, { disabled: true, size: "sm", variant: "outline" })
                    })
                  ),
                  PaginationItem(h).children(
                    PaginationNext(h, {
                      class: "sm:*:[svg]:hidden",
                      element: Button(h, { size: "sm", variant: "outline" })
                    })
                  )
                )
              )
            )
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "frame > frame-panel-footer > div > div > select-trigger > select-value: data-select-value (absent) is """,
      ]
    `)
  })
})
