import { Icon } from "#lib/icons"
import { Alert, AlertDescription } from "#ui/alert"
import { ScrollArea } from "#ui/scroll-area"
import { TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { Option, Schema } from "effect"
import { type Html, Markdown } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { drawnElements } from "../lib/elements.ts"
import { type Page, textOf } from "../lib/page.ts"
import { Installation, type PackageManager, type Settings } from "../lib/settings.ts"
import { CodeBlock, CollapsibleCode, PackageCommand, plainTabsList } from "./CodeBlock.ts"
import { ComponentPreview } from "./ComponentPreview.ts"

const infoIcon = [
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["path", { d: "M12 16v-4" }],
  ["path", { d: "M12 8h.01" }]
] as const

const installationLabels: Readonly<Record<Installation, string>> = { command: "Command", manual: "Manual" }

/** The body of a page: each Markdown element with its look, and the elements of `lib/elements.ts`. */
export const PageContent = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly page: Page
    readonly settings: Settings
    readonly onSelectInstallation: (installation: Installation) => NoInfer<Msg>
    readonly onSelectPackageManager: (packageManager: PackageManager) => NoInfer<Msg>
  }
) => {
  const { page, settings } = options
  // Both are drawn in the order the document holds them, which is the order they were compiled in.
  let headingIndex = 0
  let tableIndex = 0
  return Markdown.viewBlocks<Msg>(h, Markdown.decodeDocument(page.document), {
    views: {
      Blockquote: (h, _blockquote, blocks) => h.blockquote.class("mt-6 border-l-2 ps-6 italic").children(blocks),
      CodeBlock: (h, _codeBlock, index) => {
        const code = page.code[index]!
        const key = `code-${index}`
        const command = textOf(code)
        if (command.startsWith("npm install")) {
          return PackageCommand(h, {
            command,
            key,
            packageManager: settings.packageManager,
            onSelect: options.onSelectPackageManager
          })
        }
        return code.isSource ? CollapsibleCode(h, { key, props: { code } }) : CodeBlock(h, { code, key })
      },
      Heading: (h, { level }, content) => {
        const id = page.headings[headingIndex++]?.id
        if (id === undefined) {
          return h.h3.class("mt-8 scroll-m-32 font-medium tracking-tight").children(content)
        }
        const link = h.a.class("no-underline underline-offset-4 hover:underline").attr("href", `#${id}`)
          .children(content)
        if (level === 2) {
          return h.h2
            .id(id)
            .class(
              "mt-12 scroll-m-20 font-heading font-semibold text-2xl first:mt-0 lg:mt-16 [&+p]:mt-4! *:[code]:text-2xl"
            )
            .children(link)
        }
        return level === 3
          ? h.h3.id(id).class("mt-8 scroll-m-20 font-semibold text-lg *:[code]:text-lg").children(link)
          : h.h4.id(id).class("mt-8 scroll-m-20 font-medium tracking-tight").children(content)
      },
      Image: (h, { alt, url }) => h.img.class("rounded-md").attrs({ alt, src: url }),
      InlineCode: (h, { value }) =>
        h.code
          .class(
            "relative rounded-md bg-muted px-[0.3rem] py-[0.2rem] font-mono text-[.8125rem] text-muted-foreground outline-none"
          )
          .children(value),
      Link: (h, { url }, content) =>
        h.a.class("font-medium text-foreground underline underline-offset-4").attr("href", url).children(content),
      List: (h, { isOrdered, startNumber }, items) =>
        isOrdered
          ? h.ol
            .class("my-6 ms-6 list-decimal text-muted-foreground")
            .attr("start", Option.getOrUndefined(Option.map(startNumber, String)))
            .children(items)
          : h.ul.class("my-6 ms-6 list-disc text-muted-foreground").children(items),
      // The text of an item is a paragraph here, on the item's own lines.
      ListItem: (h, _listItem, blocks) => h.li.class("mt-2 [&>p]:leading-[inherit]").children(blocks),
      Paragraph: (h, _paragraph, content) =>
        h.p.class("not-first:mt-6 text-muted-foreground leading-relaxed").children(content),
      Strong: (h, _strong, content) => h.strong.class("font-medium text-foreground").children(content),
      Table: (h, _table, headerRow, bodyRows) =>
        ScrollArea(h, {
          class: "my-6",
          key: `table-${tableIndex++}`,
          scrollbarGutter: true,
          children: [
            h.table.class("relative w-full border-none text-sm").children(
              h.thead.children(headerRow),
              h.tbody.children(bodyRows)
            )
          ]
        }),
      TableCell: (h, _tableCell, content, alignment, isHeader) =>
        isHeader
          ? h.th
            .class("px-4 py-2 text-left font-medium [[align=center]]:text-center [[align=right]]:text-right")
            .attr("align", alignment === "None" ? undefined : alignment.toLowerCase())
            .children(content)
          : h.td
            .class("whitespace-nowrap px-4 py-2 text-left [[align=center]]:text-center [[align=right]]:text-right")
            .attr("align", alignment === "None" ? undefined : alignment.toLowerCase())
            .children(content),
      TableRow: (h, _tableRow, cells) => h.tr.class("m-0 border-b last:border-b-none").children(cells),
      ThematicBreak: (h) => h.hr.class("my-4 md:my-8")
    },
    islands: Markdown.islandsFor(drawnElements, {
      Alert: (h: Html.H<Msg>, _attributes, content) =>
        Alert(h, { class: "my-6 bg-muted/24" }).children(
          Icon(h, "info", infoIcon),
          AlertDescription(h).children(content)
        ),
      CodeTabs: (h: Html.H<Msg>, _attributes, content, index) =>
        Tabs(h, {
          key: `installation-${index}`,
          props: { tabs: Installation.literals.map((value) => ({ value })), value: settings.installation },
          onEmit: {
            Selected: ({ value }) => Schema.is(Installation)(value) ? options.onSelectInstallation(value) : undefined
          },
          view: (tabs) =>
            TabsRoot(h, tabs, { class: "relative mt-6 w-full" }).children(
              TabsList(h, tabs, { class: plainTabsList }).children(
                Installation.literals.map((value) =>
                  TabsTab(h, tabs, { class: "rounded-lg", value }).children(installationLabels[value])
                )
              ),
              // The page holds one `TabsPanel` for each, in this order.
              Installation.literals.map((value, panel) => TabsPanel(h, tabs, { value })?.children(content[panel]))
            )
        }),
      ComponentPreview: (h: Html.H<Msg>, { align, class: className, name }, _content, index) => {
        const { code, example } = page.examples[name]!
        // A page can show one example twice.
        const key = `${name}-${index}`
        return ComponentPreview(h, {
          key,
          props: { align, class: className, code },
          slots: { example: example(h, { key }) }
        })
      },
      Steps: (h: Html.H<Msg>, _attributes, content) =>
        h.div.class("steps [&>h3]:step mb-12 [counter-reset:step] *:[h3]:first:mt-0!").children(content),
      TabsPanel: (h: Html.H<Msg>, _attributes, content) =>
        h.div
          .class("relative [&>.steps]:mt-6 [&_h3]:font-medium [&_h3]:text-base *:[figure]:first:mt-0")
          .children(content),
      WrappedTables: (h: Html.H<Msg>, _attributes, content) => h.div.class("[&_td]:whitespace-normal").children(content)
    })
  })
}
