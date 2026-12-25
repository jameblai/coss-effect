import { createHighlighter } from "shiki"
import type { Code } from "../src/lib/page.ts"

/** The languages a page can show. */
export const languages = ["bash", "css", "diff", "html", "json", "text", "ts"] as const
export type Language = typeof languages[number]

const highlighter = await createHighlighter({
  langs: languages.filter((language) => language !== "text"),
  themes: ["github-dark", "github-light", "github-light-default"]
})

type Token = readonly [text: string, light: string, dark: string]

/** Colours code as the pages show it. The source of a file has the theme of a file, and any other code the prose's. */
export const highlight = (
  raw: string,
  options: { readonly language: Language; readonly title?: string | undefined; readonly isSource: boolean }
): Code => {
  const lines = highlighter.codeToTokensWithThemes(raw, {
    lang: options.language,
    themes: { dark: "github-dark", light: options.isSource ? "github-light" : "github-light-default" }
  })
  return {
    ...options,
    raw,
    lines: lines.map((line) => {
      const runs: Array<Token> = []
      for (const { content, variants } of line) {
        const light = variants["light"]?.color ?? "inherit"
        const dark = variants["dark"]?.color ?? "inherit"
        const last = runs.at(-1)
        // Spaces show no colour, so they join the run before them.
        if (last !== undefined && (content.trim() === "" || (last[1] === light && last[2] === dark))) {
          runs[runs.length - 1] = [last[0] + content, last[1], last[2]]
        } else {
          runs.push([content, light, dark])
        }
      }
      return runs
    })
  }
}
