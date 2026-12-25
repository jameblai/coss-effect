/**
 * Compiles a page. The elements that stand for code (`Snippet`,
 * `Installation`, `ComponentSource`, `CopyCommand`) are written out as
 * Markdown first, so one text gives both the page that is drawn and the one
 * the "Copy Markdown" button copies.
 */
import { Option, Predicate, Result, Schema } from "effect"
import { Markdown, MarkdownParser } from "effect/ui/html"
import { existsSync, readFileSync } from "node:fs"
import { basename, dirname, extname, join, relative } from "node:path"
import { drawnElements, pageElements } from "../src/lib/elements.ts"
import { type Code, type Page, type PageHeading, textOf } from "../src/lib/page.ts"
import { importsOf, particles, pathOf, readRegion, repository, snippets } from "./files.ts"
import { highlight, type Language, languages } from "./highlight.ts"

const Frontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  /** The kit's module of the component, such as `Dialog`. */
  kit: Schema.optional(Schema.String)
})

const { version }: { readonly version: string } = JSON.parse(
  readFileSync(join(repository, "node_modules/effect/package.json"), "utf8")
)
const kitSource = `https://github.com/Effect-TS/effect/blob/effect@${version}/packages/effect/src/ui/kit`

/** A compiled page, but for the examples it draws, which the module of the page imports. */
export interface CompiledPage {
  readonly page: Omit<Page, "examples">
  readonly examples: Readonly<Record<string, Code>>
  /** Every file the page is made of beside its own. */
  readonly files: ReadonlyArray<string>
}

const directive = /^::(\w+)(?:\{(.*)\})?[ \t]*$/gm

const attributesOf = (source: string | undefined): Readonly<Record<string, string | undefined>> =>
  Object.fromEntries(Array.from((source ?? "").matchAll(/(\w+)="([^"]*)"/g), ([, key, value]) => [key, value]))

/** A code block, with a fence longer than any in the code. */
const fence = (language: string, code: string, meta = ""): string => {
  const marks = "`".repeat(Math.max(3, ...Array.from(code.matchAll(/`+/g), ([run]) => run.length + 1)))
  return `${marks}${language}${meta}\n${code}\n${marks}`
}

/** The folder's files in one shell word: `src/lib/{cn,element}.ts`. */
const inOneWord = (folder: string, files: ReadonlyArray<string>): string => {
  const names = files.map((file) => basename(file, ".ts"))
  return `${folder}/${names.length === 1 ? names[0] : `{${names.join(",")}}`}.ts`
}

const plainText = (nodes: ReadonlyArray<Markdown.Inline>): string =>
  nodes
    .map((node) => "value" in node ? node.value : "content" in node ? plainText(node.content) : "")
    .join("")

const slugOf = (title: string): string =>
  title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replaceAll(" ", "-")

const childrenOf = (block: Markdown.Block): ReadonlyArray<Markdown.Block> => {
  switch (block._tag) {
    case "Island":
    case "Blockquote":
      return block.blocks
    case "List":
      return block.items.flatMap((item) => item.blocks)
    default:
      return []
  }
}

export const compilePage = (file: string, authoredText: string): CompiledPage => {
  const name = relative(repository, file)
  const fail = (message: string): never => {
    throw new Error(`${name}: ${message}`)
  }
  const files = new Set<string>()
  const read = (path: string, element: string): string => {
    if (!existsSync(join(repository, path))) return fail(`${element} names ${path}, which doesn't exist`)
    files.add(join(repository, path))
    return readFileSync(join(repository, path), "utf8").trimEnd()
  }

  const authored = Result.getOrThrowWith(
    MarkdownParser.parseMarkdownWithFrontmatter(authoredText, { frontmatter: Frontmatter, islands: pageElements }),
    (error) => new Error(`${name}: ${error.message}`)
  )
  const frontmatter = Option.getOrElse(authored.frontmatter, () => fail("the title and the description are missing"))
  const { description, kit, title } = frontmatter
  if (kit !== undefined && !existsSync(join(repository, `node_modules/effect/src/ui/kit/${kit}.ts`))) {
    fail(`effect/ui/kit has no module ${kit}`)
  }
  const languageOf = ({ language }: Markdown.CodeBlock): Language =>
    languages.find((known) => known === Option.getOrUndefined(language)) ??
      fail(`a code block has to name its language: ${languages.join(", ")}`)
  const check = (blocks: ReadonlyArray<Markdown.Block>): void => {
    for (const block of blocks) {
      if (block._tag === "Heading" && (block.level === 1 || block.level > 4)) {
        fail("a heading has two to four #. The title is the page's only first-level heading")
      }
      if (block._tag === "CodeBlock") {
        if (languageOf(block) === "ts") fail("TypeScript is shown from a file that is checked: use ::Snippet")
      }
      check(childrenOf(block))
    }
  }
  check(authored.document.blocks)

  /** The files of components, from their names: `calendar popover`. */
  const componentsOf = (names: string): ReadonlyArray<string> =>
    names.split(" ").map((component) => {
      const path = `src/ui/${component}.ts`
      read(path, "The installation")
      return path
    })
  /** What components import and isn't one of them. */
  const neededBy = (components: ReadonlyArray<string>): ReadonlyArray<string> =>
    [...new Set(components.flatMap(importsOf))].filter((path) => !components.includes(path)).sort()
  const source = (path: string): string =>
    fence(extname(path).slice(1), read(path, "ComponentSource"), ` title="${path}" source`)
  const copyCommand = (components: ReadonlyArray<string>): string => {
    const needed = [...neededBy(components), ...components]
    const folders = ["src/lib", "src/ui"].map((folder) => ({
      files: needed.filter((path) => dirname(path) === folder),
      folder
    }))
    return fence(
      "bash",
      [
        `mkdir -p ${folders.map(({ folder }) => folder).join(" ")}`,
        ...folders.map(({ files, folder }) => `cp -n ../coss-effect/${inOneWord(folder, files)} ${folder}/`)
      ].join("\n")
    )
  }
  const importList = (components: ReadonlyArray<string>): string =>
    neededBy(components).map((path) => {
      const page = join(repository, `docs/content/components/${basename(path, ".ts")}.md`)
      const href = dirname(path) === "src/ui"
        ? existsSync(page) ? pathOf(page) : undefined
        : path.startsWith("src/lib/composer-")
        ? "/docs/components/composer"
        : "/docs/get-started#shared-files"
      return href === undefined ? `- \`${path}\`` : `- [\`${path}\`](${href})`
    }).join("\n")
  const installation = (components: ReadonlyArray<string>): string =>
    `:::::CodeTabs

::::TabsPanel{value="command"}

${copyCommand(components)}

::::

::::TabsPanel{value="manual"}

:::Steps

### Install the following dependencies:

${fence("bash", "npm install effect tailwind-merge")}

### Copy the files the component imports into your project.

${importList(components)}

### Copy and paste the following code into your project.

${components.map(source).join("\n\n")}

### Update the import paths to match your project setup.

:::

::::

:::::`

  const drawn = authoredText.replace(/^---\n[\s\S]*?\n---\n/, "").replace(directive, (line, element: string, rest) => {
    const attributes = attributesOf(rest)
    switch (element) {
      case "Snippet": {
        const [snippet, region] = attributes["name"]!.split("#")
        const path = relative(repository, join(snippets, `${snippet}.ts`))
        const code = readRegion(read(path, "Snippet"), region) ?? fail(`${path} has no region "${region}"`)
        return fence("ts", code, attributes["title"] === undefined ? "" : ` title="${attributes["title"]}"`)
      }
      case "ComponentSource":
        return source(attributes["file"]!)
      case "CopyCommand":
        return copyCommand(componentsOf(attributes["name"]!))
      case "Installation":
        return installation(componentsOf(attributes["name"]!))
      default:
        return line
    }
  })

  const document = Result.getOrThrowWith(
    MarkdownParser.parseMarkdown(drawn, { islands: drawnElements }),
    (error) => new Error(`${name}, with its code written out: ${error.message}`)
  )

  const headings: Array<PageHeading> = []
  const code: Array<Code> = []
  const examples: Record<string, Code> = {}
  const slugs = new Map<string, number>()
  const visit = (blocks: ReadonlyArray<Markdown.Block>, inSteps: boolean): void => {
    for (const block of blocks) {
      if (block._tag === "Heading") {
        const title = plainText(block.content)
        const slug = slugOf(title)
        const count = slugs.get(slug) ?? 0
        if (!inSteps) slugs.set(slug, count + 1)
        headings.push({
          level: block.level,
          title,
          ...(inSteps ? {} : { id: count === 0 ? slug : `${slug}-${count}` })
        })
      } else if (block._tag === "CodeBlock") {
        const meta = Option.getOrElse(block.meta, () => "")
        const title = /title="([^"]*)"/.exec(meta)?.[1]
        code.push(highlight(block.value.replace(/\n$/, ""), {
          isSource: ` ${meta}`.endsWith(" source"),
          language: languageOf(block),
          ...(title === undefined ? {} : { title })
        }))
      } else if (block._tag === "Island" && block.name === "ComponentPreview") {
        const example = block.attributes["name"]!
        const path = relative(repository, join(particles, `${example}.ts`))
        examples[example] ??= highlight(read(path, "ComponentPreview"), { isSource: true, language: "ts" })
      }
      visit(childrenOf(block), inSteps || (block._tag === "Island" && block.name === "Steps"))
    }
  }
  visit(document.blocks, false)

  const markdown = drawn
    .replace(directive, (_, _element, rest) => fence("ts", textOf(examples[attributesOf(rest)["name"]!]!)))
    .replace(
      /^:+TabsPanel\{value="(\w)(\w*)"\}$/gm,
      (_, first: string, rest: string) => `**${first.toUpperCase()}${rest}**`
    )
    .replace(/^:{3,}.*$/gm, "")
    .replace(/^(`{3,}\w+.*) source$/gm, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

  // The page holds the text of its code once, in the lines it draws: here the code is only named.
  const named = [...code.entries(), ...Object.entries(examples)].reduce(
    (text, [name, value]) => text.replaceAll(`\n${textOf(value)}\n`, `\n\0${name}\0\n`),
    `# ${title}\n\n${description}\n\n${markdown}\n`
  )
  const withoutCode = (_key: string, node: unknown) =>
    Predicate.isTagged(node, "CodeBlock") ? { ...node, value: "" } : node

  return {
    examples,
    files: [...files],
    page: {
      code,
      description,
      document: JSON.parse(JSON.stringify(Markdown.encodeDocument(document), withoutCode)),
      headings,
      markdown: named,
      path: pathOf(file),
      title,
      ...(kit === undefined ? {} : { kitUrl: `${kitSource}/${kit}.ts` })
    }
  }
}
