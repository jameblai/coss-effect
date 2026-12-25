/**
 * Every example of the docs beside coss's, as `compare.tsx` compares them: as
 * it is first drawn, and after each thing a reader can do to it that
 * `interactions` names.
 */
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { alignOf, check, compare, differing, frameOf, type Interaction, names } from "./compare.tsx"

const pages = import.meta.glob<string>("../../docs/content/**/*.md", { eager: true, import: "default", query: "?raw" })

/** Every `ComponentPreview` of our pages. */
const previews = Object.values(pages).flatMap((page) =>
  Array.from(page.matchAll(/^::ComponentPreview\{(.*)\}$/gm), ([, attributes = ""]) => ({
    align: alignOf(attributes),
    class: /\bclass="([^"]*)"/.exec(attributes)?.[1],
    name: /\bname="([^"]*)"/.exec(attributes)?.[1] ?? ""
  }))
)

/** What a reader does to an example, by the word that follows its name in `differences.json`. */
const interactions: Readonly<Record<string, Interaction>> = {
  open: {
    target: ":is([aria-haspopup], [role=combobox], [data-slot$=-trigger])" +
      ":not(:disabled, [data-disabled], [data-slot=preview-card-trigger])" +
      // A tooltip opens on a hover. What has one can open something of its own.
      ":not([data-slot=tooltip-trigger]:not([aria-haspopup]))",
    act: (target) =>
      userEvent.click(target, {
        button: target.getAttribute("data-slot") === "context-menu-trigger" ? "right" : "left"
      })
  },
  hovered: {
    target: ":is([data-slot=tooltip-trigger], [data-slot=preview-card-trigger]):not(:disabled, [data-disabled])",
    act: (target) => userEvent.hover(target),
    shows: ":is([data-slot=tooltip-popup], [data-slot=preview-card-content])"
  },
  typed: {
    target:
      ":is([data-slot=autocomplete-input], [data-slot=combobox-input], [data-slot=combobox-chips-input], [data-slot=composer-input]):not(:disabled)",
    act: (target) => userEvent.type(target, target.matches("[data-slot=composer-input]") ? "@" : "a")
  },
  submitted: {
    target: "form [type=submit]:not(:disabled)",
    act: (target) => userEvent.click(target)
  }
}

describe("an example is the same picture as coss's", () => {
  it.each(names)("%s", async (name) => {
    const drawn = await compare(name)
    await check(name, drawn)
    const drawnPage = new DOMParser().parseFromString(drawn.referenceHtml, "text/html")
    for (const [word, interaction] of Object.entries(interactions)) {
      const picture = `${name} ${word}`
      if (drawnPage.querySelector(`[data-slot=preview] ${interaction.target}`) === null) {
        expect(differing, `${name} has nothing for "${word}"`).not.toHaveProperty([picture])
      } else await check(picture, await compare(name, interaction))
    }
  })
})

describe("the pages", () => {
  it("draw each example in the frame coss's docs give it", () => {
    for (const { name, ...frame } of previews) expect({ name, ...frame }).toEqual({ name, ...frameOf(name) })
  })

  it("show every example, and only examples that exist", () => {
    expect([...new Set(previews.map(({ name }) => name))].sort()).toEqual([...names].sort())
  })

  it("have every example that differences.json names", () => {
    expect(names).toEqual(expect.arrayContaining(Object.keys(differing).map((picture) => picture.split(" ")[0])))
  })
})
