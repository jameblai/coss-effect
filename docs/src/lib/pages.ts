import { Component } from "effect/ui"
import { groups } from "virtual:docs-pages"
import { makeDocsPage } from "../components/DocsPage.ts"
import type { PageLink } from "./page.ts"

const pages = groups.flatMap((group) => group.pages)

const lazyPage = ({ load }: PageLink, index: number) =>
  Component.lazy(
    "DocsPage",
    () =>
      load().then(({ page }) => makeDocsPage(page, { next: pages[index + 1]?.path, previous: pages[index - 1]?.path }))
  )

const components = new Map(pages.map((link, index) => [link.path, lazyPage(link, index)]))

/** The page at an address, as a component whose code loads when it is first shown. `undefined` where there is none. */
export const findPage = (path: string): ReturnType<typeof lazyPage> | undefined => components.get(path)

export { groups, pages }
