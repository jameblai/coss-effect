import { Schema } from "effect"
import type { Markdown } from "effect/ui/html"
import type { Example } from "./example.ts"

/** Code highlighted when the site is built. */
export const Code = Schema.Struct({
  language: Schema.String,
  title: Schema.optional(Schema.String),
  /** Whether it is the source of a file, which is drawn with line numbers. */
  isSource: Schema.Boolean,
  /** The colours it has, light and dark. */
  colors: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  /** The runs of one colour in each line: the text, and which of the colours. */
  lines: Schema.Array(Schema.Array(Schema.Tuple([Schema.String, Schema.Number])))
})
export type Code = typeof Code.Type

/** The code as text. */
export const textOf = ({ lines }: Code): string => lines.map((line) => line.map(([text]) => text).join("")).join("\n")

/** A heading of the page. One inside `Steps` is a step: it has no `id` and stays out of the table of contents. */
export const PageHeading = Schema.Struct({
  id: Schema.optional(Schema.String),
  level: Schema.Number,
  title: Schema.String
})
export type PageHeading = typeof PageHeading.Type

/** An example of the page, by the name of its file. */
export interface PageExample {
  readonly example: Example
  readonly code: Code
}

/** What a Markdown file of `docs/content` compiles to. */
export interface Page {
  readonly path: string
  readonly title: string
  readonly description: string
  /** The address of the kit's file of the component, which documents it. */
  readonly kitUrl?: string | undefined
  /** The page as Markdown, but for the code the page holds already: `markdownOf` puts it in. */
  readonly markdown: string
  /** Every heading, in the order the document holds them. */
  readonly headings: ReadonlyArray<PageHeading>
  /** The code blocks, in the order the document holds them. */
  readonly code: ReadonlyArray<Code>
  readonly examples: Readonly<Record<string, PageExample>>
  readonly document: Markdown.DocumentEncoded
}

/** The page as Markdown, for the "Copy Markdown" button. */
export const markdownOf = ({ code, examples, markdown }: Page): string =>
  // oxlint-disable-next-line no-control-regex -- the mark `compilePage` leaves, which no text holds.
  markdown.replace(/\0(.+?)\0/g, (_, name: string) => textOf(examples[name]?.code ?? code[Number(name)]!))

export interface PageLink {
  readonly title: string
  readonly path: string
  readonly load: () => Promise<{ readonly page: Page }>
}

export interface PageGroup {
  readonly title: string
  readonly pages: ReadonlyArray<PageLink>
}
