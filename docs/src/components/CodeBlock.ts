import { Button } from "#ui/button"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { ScrollArea } from "#ui/scroll-area"
import { Separator } from "#ui/separator"
import { TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible, Tabs } from "effect/ui/kit"
import {
  ComputerTerminal02Icon,
  CssFile01Icon,
  Folder01Icon,
  ThirdBracketIcon,
  Typescript02Icon
} from "../lib/icons.ts"
import { Code, textOf } from "../lib/page.ts"
import { PackageManager } from "../lib/settings.ts"
import { CopyButton } from "./CopyButton.ts"

const scrollArea =
  "**:data-[slot=scroll-area-scrollbar]:data-[orientation=horizontal]:mx-2 **:data-[slot=scroll-area-scrollbar]:data-[orientation=vertical]:my-2"

const proseCode =
  "w-max min-w-full px-4 py-3.5 text-[.8125rem] outline-none has-data-[slot=tabs]:p-0 has-data-highlighted-line:px-0 has-data-line-numbers:px-0"

const languageIcons: Readonly<Record<string, typeof Folder01Icon>> = {
  css: CssFile01Icon,
  json: ThirdBracketIcon,
  ts: Typescript02Icon
}

const lines = <Msg>(h: Html.H<Msg>, code: Code) =>
  code.lines.flatMap((line, index) => [
    index > 0 && "\n",
    h.span.attr("data-line", "").children(
      // Keeps the height of an empty line.
      line.length === 0 && " ",
      line.map(([text, color]) => {
        const [light, dark] = code.colors[color]!
        return h.span.style({ "--shiki-light": light, "--shiki-dark": dark }).children(text)
      })
    )
  ])

/** Highlighted code with a copy button, and with line numbers when it is the source of a file. */
export const CodeBlock = <Msg>(
  h: Html.H<Msg>,
  options: { readonly code: Code; readonly key?: string | undefined }
) => {
  const { code, key } = options
  const copyButton = CopyButton(h, { key, props: { value: textOf(code) } })
  return h.figure.attr("data-rehype-pretty-code-figure", "").children(
    code.title !== undefined &&
      h.figcaption
        .class(
          "flex items-center gap-2 text-[.8125rem] text-code-foreground [&_svg]:size-4.5 [&_svg]:text-code-foreground sm:[&_svg]:size-4",
          !code.isSource && "[&_svg]:opacity-70"
        )
        .attrs({ "data-language": code.language, "data-rehype-pretty-code-title": "" })
        .children((languageIcons[code.language] ?? Folder01Icon)(h), code.title),
    code.isSource && copyButton,
    ScrollArea(h, {
      class: scrollArea,
      key,
      children: [
        code.isSource
          ? h.pre
            .class(
              "text-[.8125rem] min-w-0 w-max px-4 py-3.5 outline-none has-data-[highlighted-line]:px-0 has-data-[line-numbers]:ps-0 has-data-[slot=tabs]:p-0 !bg-transparent"
            )
            .children(h.code.attr("data-line-numbers", "").children(lines(h, code)))
          : h.pre.class(proseCode).children(
            copyButton,
            h.code.class("grid").attr("data-language", code.language).children(lines(h, code))
          )
      ]
    })
  )
}

const CollapsibleCodeMessage = UiSchema.TaggedEnum({ ToggledCode: { open: Schema.Boolean } })

/** A `CodeBlock` that shows its first lines until it is expanded. */
export const CollapsibleCode = Html.component({
  name: "CollapsibleCode",
  props: Schema.Struct({ code: Code }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: CollapsibleCodeMessage
}).make({
  init: () => ({ open: false }),
  update: { ToggledCode: ($, { open }) => $.evolve({ open }) },
  view: (h, model) =>
    Collapsible(h, {
      // Closed, the panel still shows its first lines.
      props: { keepMounted: "css", open: model.open },
      onEmit: {
        Settled: () => undefined,
        Toggled: ({ open }) => CollapsibleCodeMessage.ToggledCode({ open })
      },
      view: (collapsible) => {
        const label = model.open ? "Collapse" : "Expand"
        return CollapsibleRoot(h, collapsible, { class: "group/collapsible relative md:-mx-1" }).children(
          h.div.class("absolute top-1.5 right-10 z-10 flex items-center").children(
            Button(h, {
              class: "text-muted-foreground",
              element: CollapsibleTrigger(h, collapsible),
              variant: "ghost"
            }).children(label),
            Separator(h, { class: "mx-1.5 h-5", props: { orientation: "vertical" } })
          ),
          CollapsiblePanel(h, collapsible, {
            // Closing stops at the first lines, not at the nothing a panel shrinks to.
            class:
              "[&>figure]:md:!mx-0 relative mt-6 h-full overflow-hidden data-closed:max-h-64 data-ending-style:h-full [&>figure]:mt-0"
          })?.children(CodeBlock(h, { code: h.props.code })),
          CollapsibleTrigger(h, collapsible, {
            class:
              "absolute inset-x-0 -bottom-2 flex h-20 cursor-pointer items-center justify-center rounded-b-lg bg-gradient-to-b from-transparent via-50% via-background to-background font-medium text-muted-foreground text-sm transition-colors hover:text-foreground group-data-open/collapsible:hidden"
          }).children(label)
        )
      }
    })
})

// The pill is hidden until the tabs have measured the active one, which is after the first frame of a page, and in its
// static HTML. Until then the active tab draws the same pill itself.
const unmeasuredPill =
  "[&>[hidden]~[data-active]]:before:absolute [&>[hidden]~[data-active]]:before:-inset-px [&>[hidden]~[data-active]]:before:-z-1 [&>[hidden]~[data-active]]:before:rounded-lg [&>[hidden]~[data-active]]:before:bg-accent dark:[&>[hidden]~[data-active]]:before:bg-input"

/** The classes of the tab lists of the site: no surface, and a muted pill on the active tab. */
export const plainTabsList =
  `${unmeasuredPill} bg-transparent p-0 *:data-[slot=tab-indicator]:rounded-lg *:data-[slot=tab-indicator]:bg-accent *:data-[slot=tab-indicator]:shadow-none`

const installWords: Readonly<Record<PackageManager, string>> = {
  bun: "bun add",
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add"
}

/** An `npm install` command, with a tab for each package manager. */
export const PackageCommand = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly command: string
    readonly key: string
    readonly packageManager: PackageManager
    readonly onSelect: (packageManager: PackageManager) => NoInfer<Msg>
  }
) => {
  const commandFor = (packageManager: PackageManager) =>
    options.command.replace(installWords.npm, installWords[packageManager])
  return Tabs(h, {
    key: options.key,
    props: { tabs: PackageManager.literals.map((value) => ({ value })), value: options.packageManager },
    onEmit: { Selected: ({ value }) => Schema.is(PackageManager)(value) ? options.onSelect(value) : undefined },
    view: (tabs) =>
      h.figure.attr("data-rehype-pretty-code-figure", "").children(
        ScrollArea(h, {
          class: scrollArea,
          key: options.key,
          children: [
            h.div.class(proseCode).children(
              TabsRoot(h, tabs, { class: "gap-0" }).children(
                h.div.class("flex items-center gap-2 border-border/64 border-b px-4 py-1 font-mono").children(
                  ComputerTerminal02Icon(h, { class: "size-5 text-code-foreground sm:size-4" }),
                  TabsList(h, tabs, { class: plainTabsList }).children(
                    PackageManager.literals.map((value) =>
                      TabsTab(h, tabs, { class: "rounded-lg", value }).children(value)
                    )
                  )
                ),
                ScrollArea(h, {
                  class: scrollArea,
                  key: `${options.key}-command`,
                  children: PackageManager.literals.map((value) =>
                    TabsPanel(h, tabs, { class: "mt-0 w-max px-4 py-3.5", value })?.children(
                      h.pre.children(
                        h.code
                          .class("relative font-mono text-[.8125rem] leading-none")
                          .attr("data-language", "bash")
                          .children(commandFor(value))
                      )
                    )
                  )
                })
              ),
              CopyButton(h, { key: options.key, props: { value: commandFor(options.packageManager) } })
            )
          ]
        })
      )
  })
}
