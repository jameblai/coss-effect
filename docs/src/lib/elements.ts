import { Schema } from "effect"

const authoredAndDrawn = {
  Alert: Schema.Struct({}),
  ComponentPreview: Schema.Struct({
    /** The particle's file, without `.ts`. */
    name: Schema.String,
    /** Where the example stands in the frame. The middle unless set. */
    align: Schema.optional(Schema.Literals(["start", "center", "end"])),
    /** Classes for the frame, such as the width of the example in it. */
    class: Schema.optional(Schema.String)
  }),
  /** Tables whose cells wrap, for descriptions too long to scroll to. */
  WrappedTables: Schema.Struct({})
}

/** The elements the page is drawn with, each by a view in `components/PageContent.ts`. */
export const drawnElements = {
  ...authoredAndDrawn,
  CodeTabs: Schema.Struct({}),
  Steps: Schema.Struct({}),
  TabsPanel: Schema.Struct({ value: Schema.Literals(["command", "manual"]) })
}

/** The elements a page is written with. `plugin/page.ts` writes the ones that aren't drawn out as Markdown. */
export const pageElements = {
  ...authoredAndDrawn,
  /** A file of the library, from the root of the repository. */
  ComponentSource: Schema.Struct({ file: Schema.String }),
  /** The command that copies components, `src/ui` files without `.ts` and with a space between, and their imports. */
  CopyCommand: Schema.Struct({ name: Schema.String }),
  /** The command, and the steps to do the same by hand. */
  Installation: Schema.Struct({ name: Schema.String }),
  Snippet: Schema.Struct({
    /** A file of `docs/src/snippets` without `.ts`, and one of its regions: `kbd#single-key`. */
    name: Schema.String,
    title: Schema.optional(Schema.String)
  })
}
