import { ChevronUpIcon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import { CardFrame, CardFrameFooter, CardFrameHeader, CardFrameTitle } from "#ui/card"
import { Checkbox } from "#ui/checkbox"
import { DialogPopup, DialogTrigger } from "#ui/dialog"
import { Frame, FrameFooter } from "#ui/frame"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "#ui/pagination"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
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
import { Badge as CossBadge } from "@coss/ui/components/badge"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  CardFrame as CossCardFrame,
  CardFrameFooter as CossCardFrameFooter,
  CardFrameHeader as CossCardFrameHeader,
  CardFrameTitle as CossCardFrameTitle
} from "@coss/ui/components/card"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import {
  Dialog as CossDialog,
  DialogPopup as CossDialogPopup,
  DialogTrigger as CossDialogTrigger
} from "@coss/ui/components/dialog"
import { Frame as CossFrame, FrameFooter as CossFrameFooter } from "@coss/ui/components/frame"
import {
  Menu as CossMenu,
  MenuItem as CossMenuItem,
  MenuPopup as CossMenuPopup,
  MenuTrigger as CossMenuTrigger
} from "@coss/ui/components/menu"
import {
  Pagination as CossPagination,
  PaginationContent as CossPaginationContent,
  PaginationItem as CossPaginationItem,
  PaginationNext as CossPaginationNext,
  PaginationPrevious as CossPaginationPrevious
} from "@coss/ui/components/pagination"
import {
  Popover as CossPopover,
  PopoverPopup as CossPopoverPopup,
  PopoverTrigger as CossPopoverTrigger
} from "@coss/ui/components/popover"
import {
  Select as CossSelect,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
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
import type { Html } from "effect/ui/html"
import { Dialog, Menu, Popover, Select } from "effect/ui/kit"
import { ChevronUpIcon as LucideChevronUp } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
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

const CossLines = ({ variant }: { readonly variant: TableVariant }) => (
  <CossDialog open>
    <CossDialogTrigger render={<CossButton size="xs" variant="outline" />}>Lines</CossDialogTrigger>
    <CossDialogPopup className="p-12" id="inner">
      <CossTable variant={variant}>
        <CossTableCaption>Lines</CossTableCaption>
        <CossTableHeader>
          <CossTableRow>
            <CossTableHead>Item</CossTableHead>
            <CossTableHead>Price</CossTableHead>
          </CossTableRow>
        </CossTableHeader>
        <CossTableBody>
          <CossTableRow>
            <CossTableCell>Pen</CossTableCell>
            <CossTableCell>$2</CossTableCell>
          </CossTableRow>
          <CossTableRow data-state="selected">
            <CossTableCell>Ink</CossTableCell>
            <CossTableCell>$8</CossTableCell>
          </CossTableRow>
          <CossTableRow>
            <CossTableCell>Pad</CossTableCell>
            <CossTableCell>$4</CossTableCell>
          </CossTableRow>
        </CossTableBody>
        <CossTableFooter>
          <CossTableRow>
            <CossTableCell>Total</CossTableCell>
            <CossTableCell>$14</CossTableCell>
          </CossTableRow>
        </CossTableFooter>
      </CossTable>
    </CossDialogPopup>
  </CossDialog>
)

const lines = (h: Html.H<never>, variant: TableVariant) => {
  const row = (first: string, second: string) =>
    TableRow(h).children(TableCell(h).children(first), TableCell(h).children(second))
  return Dialog(h, {
    props: { open: true },
    onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
    view: (dialog) =>
      h.span.class("contents").children(
        Button(h, { element: DialogTrigger(h, dialog), size: "xs", variant: "outline" }).children("Lines"),
        DialogPopup(h, dialog, { class: "p-12" })?.attr("id", "inner").children(
          Table(h, { variant }).children(
            TableCaption(h).children("Lines"),
            TableHeader(h).children(
              TableRow(h).children(TableHead(h).children("Item"), TableHead(h).children("Price"))
            ),
            TableBody(h).children(row("Pen", "$2"), row("Ink", "$8").attr("data-state", "selected"), row("Pad", "$4")),
            TableFooter(h).children(row("Total", "$14"))
          )
        )
      )
  })
}

describe("table", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("p-table-1: default, with caption, header, body and footer", async () => {
    const result = await parity({
      reference: <ReferenceProjects caption />,
      effect: (h) => effectProjects(h, undefined, true)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default variant, explicit, without caption", async () => {
    const result = await parity({
      reference: <ReferenceProjects variant="default" />,
      effect: (h) => effectProjects(h, "default")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("card variant with a caption", async () => {
    const result = await parity({
      reference: <ReferenceProjects caption variant="card" />,
      effect: (h) => effectProjects(h, "card", true)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // A plain box with `role="checkbox"`: the columns it narrows, without the kit's checkbox.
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
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
                  Checkbox(h, {
                    key: "one",
                    props: { checked: true },
                    element: h.button.attr("aria-label", "Select row")
                  })
                ),
                TableCell(h).children("Website Redesign")
              ),
              TableRow(h).children(
                TableCell(h).children(
                  Checkbox(h, {
                    key: "two",
                    props: { checked: false },
                    element: h.button.attr("aria-label", "Select row")
                  })
                ),
                TableCell(h).children("Mobile App")
              )
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        ),
      interact: (body) => {
        expect(body.querySelector("#projects")!.matches("table[aria-label=Projects]")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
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
  })

  it("p-table-7: in a card frame, alone", async () => {
    const result = await parity({
      reference: <CossCardFrame className="w-full">{cossProjects}</CossCardFrame>,
      effect: (h) => CardFrame(h, { class: "w-full" }).children(projectTable(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
                      element: Button(h, { props: { disabled: true }, size: "sm", variant: "outline" })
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const theme of ["light", "dark"] as const) {
    for (const variant of ["default", "card"] as const) {
      // The second row is selected. The first, then the second, is hovered.
      for (const row of [1, 2]) {
        it(`a hovered ${row === 1 ? "row" : "selected row"}, ${variant}, ${theme}`, async () => {
          document.documentElement.classList.toggle("dark", theme === "dark")
          const result = await parity({
            reference: (
              <CossTable variant={variant}>
                <CossTableBody>
                  <CossTableRow>
                    <CossTableCell>One</CossTableCell>
                  </CossTableRow>
                  <CossTableRow data-state="selected">
                    <CossTableCell>Two</CossTableCell>
                  </CossTableRow>
                  <CossTableRow>
                    <CossTableCell>Three</CossTableCell>
                  </CossTableRow>
                </CossTableBody>
                <CossTableFooter>
                  <CossTableRow>
                    <CossTableCell>Total</CossTableCell>
                  </CossTableRow>
                </CossTableFooter>
              </CossTable>
            ),
            effect: (h) =>
              Table(h, { variant }).children(
                TableBody(h).children(
                  TableRow(h).children(TableCell(h).children("One")),
                  TableRow(h).attr("data-state", "selected").children(TableCell(h).children("Two")),
                  TableRow(h).children(TableCell(h).children("Three"))
                ),
                TableFooter(h).children(TableRow(h).children(TableCell(h).children("Total")))
              ),
            interact: async (body) => {
              const target = body.querySelector(`[data-slot=table-row]:nth-child(${row})`)!
              await userEvent.hover(target)
              await expect.poll(() => target.matches(":hover")).toBe(true)
            }
          })
          expect(result.pixels).toEqual([])
          expect(result.rendered).toEqual([])
        })
      }
    }
  }

  // A popup is drawn inside the cell of its trigger: what it holds must not count as the table's own.
  it("a popover with a checkbox and a table of its own, open in a heading and in a cell", async () => {
    const filter = "w-56 whitespace-normal"
    const result = await parity({
      // The popups' own boxes and styles are the popover's test.
      scope: "[data-slot=table-container]",
      reference: (
        <CossTable>
          <CossTableHeader>
            <CossTableRow>
              <CossTableHead>
                <CossPopover open>
                  <CossPopoverTrigger render={<CossButton size="xs" variant="outline" />}>Filter</CossPopoverTrigger>
                  <CossPopoverPopup align="start" className={filter}>
                    <span aria-checked="true" className="inline-block size-4 border" role="checkbox" />
                    <table>
                      <tbody>
                        <tr>
                          <td>One</td>
                        </tr>
                        <tr>
                          <td>Two</td>
                        </tr>
                      </tbody>
                    </table>
                  </CossPopoverPopup>
                </CossPopover>
              </CossTableHead>
              <CossTableHead>Team</CossTableHead>
            </CossTableRow>
          </CossTableHeader>
          <CossTableBody>
            <CossTableRow>
              <CossTableCell>Website</CossTableCell>
              <CossTableCell>
                <CossPopover open>
                  <CossPopoverTrigger render={<CossButton size="xs" variant="outline" />}>Assign</CossPopoverTrigger>
                  <CossPopoverPopup align="start" className="w-32">
                    <span aria-checked="true" className="inline-block size-4 border" role="checkbox" />
                  </CossPopoverPopup>
                </CossPopover>
              </CossTableCell>
            </CossTableRow>
          </CossTableBody>
        </CossTable>
      ),
      effect: (h) => {
        const checkbox = h.span.attrs({ "aria-checked": "true", class: "inline-block size-4 border", role: "checkbox" })
        const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }
        return Table(h).children(
          TableHeader(h).children(
            TableRow(h).children(
              Popover(h, {
                key: "filter",
                props: { open: true, ...popoverDefaults, align: "start" },
                onEmit: ignore,
                view: (popover) =>
                  TableHead(h).children(
                    Button(h, { element: PopoverTrigger(h, popover), size: "xs", variant: "outline" }).children(
                      "Filter"
                    ),
                    PopoverPopup(h, popover, { class: filter })?.children(
                      checkbox,
                      h.table.children(
                        h.tbody.children(h.tr.children(h.td.children("One")), h.tr.children(h.td.children("Two")))
                      )
                    )
                  )
              }),
              TableHead(h).children("Team")
            )
          ),
          TableBody(h).children(
            TableRow(h).children(
              TableCell(h).children("Website"),
              Popover(h, {
                key: "assign",
                props: { open: true, ...popoverDefaults, align: "start" },
                onEmit: ignore,
                view: (popover) =>
                  TableCell(h).children(
                    Button(h, { element: PopoverTrigger(h, popover), size: "xs", variant: "outline" }).children(
                      "Assign"
                    ),
                    PopoverPopup(h, popover, { class: "w-32" })?.children(checkbox)
                  )
              })
            )
          )
        )
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const ignoreDialog = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

  it("a cell with a checkbox of its own and an open popover that holds another", async () => {
    const result = await parity({
      scope: "[data-slot=table-container]",
      reference: (
        <CossTable>
          <CossTableBody>
            <CossTableRow>
              <CossTableCell>
                <span aria-checked="true" className="inline-block size-4 border" role="checkbox" />
                <CossPopover open>
                  <CossPopoverTrigger render={<CossButton size="xs" variant="outline" />}>Which</CossPopoverTrigger>
                  <CossPopoverPopup align="start" className="w-32">
                    <span aria-checked="true" className="inline-block size-4 border" role="checkbox" />
                  </CossPopoverPopup>
                </CossPopover>
              </CossTableCell>
              <CossTableCell>Website</CossTableCell>
            </CossTableRow>
          </CossTableBody>
        </CossTable>
      ),
      effect: (h) => {
        const checkbox = h.span.attrs({ "aria-checked": "true", class: "inline-block size-4 border", role: "checkbox" })
        return Table(h).children(
          TableBody(h).children(
            TableRow(h).children(
              Popover(h, {
                props: { open: true, ...popoverDefaults, align: "start" },
                onEmit: ignoreDialog,
                view: (popover) =>
                  TableCell(h).children(
                    checkbox,
                    Button(h, { element: PopoverTrigger(h, popover), size: "xs", variant: "outline" }).children(
                      "Which"
                    ),
                    PopoverPopup(h, popover, { class: "w-32" })?.children(checkbox)
                  )
              }),
              TableCell(h).children("Website")
            )
          )
        )
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // A dialog opened from a table is drawn inside it: the table it holds keeps its own look.
  for (
    const [outer, inner, theme] of [
      ["card", "default", "light"],
      ["card", "default", "dark"],
      ["default", "card", "light"],
      ["card", "card", "light"],
      ["card", "card", "dark"],
      ["default", "default", "light"]
    ] as const
  ) {
    for (const row of ["body", "footer"] as const) {
      it(`a dialog with a ${inner} table, opened from the ${row} of a ${outer} table, ${theme}`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        const result = await parity({
          // The popup around the inner table is the dialog's test. It inherits the caption side and the border spacing of the
          // outer table, which nothing but a table shows, and the inner table sets its own.
          scope: ["#outer [data-slot=table-container]", "#inner [data-slot=table]"],
          reference: (
            <div id="outer">
              <CossTable variant={outer}>
                <CossTableHeader>
                  <CossTableRow>
                    <CossTableHead>Order</CossTableHead>
                  </CossTableRow>
                </CossTableHeader>
                <CossTableBody>
                  <CossTableRow>
                    <CossTableCell>One</CossTableCell>
                  </CossTableRow>
                  {row === "body" && (
                    <CossTableRow>
                      <CossTableCell>
                        <CossLines variant={inner} />
                      </CossTableCell>
                    </CossTableRow>
                  )}
                </CossTableBody>
                <CossTableFooter>
                  <CossTableRow>
                    <CossTableCell>{row === "footer" ? <CossLines variant={inner} /> : "Total"}</CossTableCell>
                  </CossTableRow>
                </CossTableFooter>
              </CossTable>
            </div>
          ),
          effect: (h) =>
            h.div.id("outer").children(
              Table(h, { variant: outer }).children(
                TableHeader(h).children(TableRow(h).children(TableHead(h).children("Order"))),
                TableBody(h).children(
                  TableRow(h).children(TableCell(h).children("One")),
                  row === "body" && TableRow(h).children(TableCell(h).children(lines(h, inner)))
                ),
                TableFooter(h).children(
                  TableRow(h).children(TableCell(h).children(row === "footer" ? lines(h, inner) : "Total"))
                )
              )
            ),
          interact: async (body) => {
            const first = body.querySelector("#inner [data-slot=table-body] > tr")!
            await userEvent.hover(first)
            await expect.poll(() => first.matches(":hover")).toBe(true)
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

  for (const variant of ["default", "card"] as const) {
    it(`a menu in a row of another text style, open under the pointer, ${variant}: the row is not tinted`, async () => {
      const result = await parity({
        scope: "[data-slot=table-container]",
        reference: (
          <CossTable variant={variant}>
            <CossTableBody>
              <CossTableRow>
                <CossTableCell>Website</CossTableCell>
                <CossTableCell className="font-mono text-right uppercase">
                  <CossMenu open>
                    <CossMenuTrigger render={<CossButton size="xs" variant="outline" />}>Actions</CossMenuTrigger>
                    <CossMenuPopup align="end">
                      <CossMenuItem>Edit</CossMenuItem>
                      <CossMenuItem>Delete</CossMenuItem>
                    </CossMenuPopup>
                  </CossMenu>
                </CossTableCell>
              </CossTableRow>
              <CossTableRow>
                <CossTableCell>Mobile</CossTableCell>
                <CossTableCell />
              </CossTableRow>
            </CossTableBody>
          </CossTable>
        ),
        effect: (h) =>
          Table(h, { variant }).children(
            TableBody(h).children(
              TableRow(h).children(
                TableCell(h).children("Website"),
                Menu(h, {
                  props: {
                    ...menuDefaults,
                    align: "end",
                    items: [{ label: "Edit", value: "edit" }, { label: "Delete", value: "delete" }],
                    open: true
                  },
                  onEmit: () => undefined,
                  view: (menu) =>
                    TableCell(h, { class: "font-mono text-right uppercase" }).children(
                      Button(h, { element: MenuTrigger(h, menu), size: "xs", variant: "outline" }).children("Actions"),
                      MenuPopup(h, menu).children(
                        MenuItem(h, menu, { value: "edit" }).children("Edit"),
                        MenuItem(h, menu, { value: "delete" }).children("Delete")
                      )
                    )
                })
              ),
              TableRow(h).children(TableCell(h).children("Mobile"), TableCell(h))
            )
          ),
        interact: async (body) => {
          const popup = body.querySelector("[data-slot=menu-popup]")!
          // The popup's own padding, so no item is highlighted.
          await userEvent.hover(popup, { position: { x: 3, y: 2 } })
          await expect.poll(() => popup.matches(":hover")).toBe(true)
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a card table whose body squares its corners where the page says it is scrolled", async () => {
    const corners =
      "in-data-overflow-x-start:in-data-[variant=card]:*:[tr]:first:*:[td]:first:rounded-ss-none in-data-overflow-x-end:in-data-[variant=card]:*:[tr]:last:*:[td]:last:rounded-ee-none"
    const result = await parity({
      reference: (
        <div data-overflow-x-end="" data-overflow-x-start="">
          <CossTable variant="card">
            <CossTableBody className={corners}>
              <CossTableRow>
                <CossTableCell>One</CossTableCell>
                <CossTableCell>Two</CossTableCell>
              </CossTableRow>
            </CossTableBody>
          </CossTable>
        </div>
      ),
      effect: (h) =>
        h.div.attrs({ "data-overflow-x-end": "", "data-overflow-x-start": "" }).children(
          Table(h, { variant: "card" }).children(
            TableBody(h, { class: corners }).children(
              TableRow(h).children(TableCell(h).children("One"), TableCell(h).children("Two"))
            )
          )
        ),
      interact: (body) => {
        expect(getComputedStyle(body.querySelector("td")!).borderStartStartRadius).toBe("0px")
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
