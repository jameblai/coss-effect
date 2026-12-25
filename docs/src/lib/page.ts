import { Schema } from "effect"
import type { Markdown } from "effect/ui/html"
import type { Example } from "./example.ts"

/** Code highlighted when the site is built. */
export const Code = Schema.Struct({
  /** What the copy button copies. */
  raw: Schema.String,
  language: Schema.String,
  title: Schema.optional(Schema.String),
  /** Whether it is the source of a file, which is drawn with line numbers. */
  isSource: Schema.Boolean,
  /** The runs of one colour in each line: the text, its light colour and its dark one. */
  lines: Schema.Array(Schema.Array(Schema.Tuple([Schema.String, Schema.String, Schema.String])))
})
export type Code = typeof Code.Type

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
  /** The page as Markdown, for the "Copy Markdown" button. */
  readonly markdown: string
  /** Every heading, in the order the document holds them. */
  readonly headings: ReadonlyArray<PageHeading>
  /** The code blocks, in the order the document holds them. */
  readonly code: ReadonlyArray<Code>
  readonly examples: Readonly<Record<string, PageExample>>
  readonly document: Markdown.DocumentEncoded
}

export interface PageLink {
  readonly title: string
  readonly path: string
  readonly load: () => Promise<{ readonly page: Page }>
}

export interface PageGroup {
  readonly title: string
  readonly pages: ReadonlyArray<PageLink>
}
