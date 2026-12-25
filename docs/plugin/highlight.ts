import { createHighlighter } from "shiki"
import type { Code } from "../src/lib/page.ts"

/** The languages a page can show. */
export const languages = ["bash", "css", "diff", "html", "json", "text", "ts"] as const
export type Language = typeof languages[number]

const highlighter = await createHighlighter({
  langs: languages.filter((language) => language !== "text"),
  themes: ["github-dark", "github-light", "github-light-default"]
})

type Run = readonly [text: string, color: number]

/** Colours code as the pages show it. The source of a file has the theme of a file, and any other code the prose's. */
export const highlight = (
  raw: string,
  options: { readonly language: Language; readonly title?: string | undefined; readonly isSource: boolean }
): Code => {
  const lines = highlighter.codeToTokensWithThemes(raw, {
    lang: options.language,
    themes: { dark: "github-dark", light: options.isSource ? "github-light" : "github-light-default" }
  })
  const colors: Array<readonly [light: string, dark: string]> = []
  const colorOf = (light: string, dark: string): number => {
    const known = colors.findIndex((color) => color[0] === light && color[1] === dark)
    return known === -1 ? colors.push([light, dark]) - 1 : known
  }
  return {
    ...options,
    colors,
    lines: lines.map((line) => {
      const runs: Array<Run> = []
      for (const { content, variants } of line) {
        const last = runs.at(-1)
        // Spaces show no colour, so they join the run before them.
        const color = last !== undefined && content.trim() === ""
          ? last[1]
          : colorOf(variants["light"]?.color ?? "inherit", variants["dark"]?.color ?? "inherit")
        if (last?.[1] === color) runs[runs.length - 1] = [last[0] + content, color]
        else runs.push([content, color])
      }
      return runs
    })
  }
}
