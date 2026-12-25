import { Component } from "effect/ui"
import { groups } from "virtual:docs-pages"
import { makeDocsPage } from "../components/DocsPage.ts"
import type { PageLink } from "./page.ts"

const pages = groups.flatMap((group) => group.pages)

const loaded = new Set<string>()

const lazyPage = ({ load, path }: PageLink, index: number) =>
  Component.lazy(
    "DocsPage",
    () =>
      load().then(({ page }) => {
        loaded.add(path)
        return makeDocsPage(page, { next: pages[index + 1]?.path, previous: pages[index - 1]?.path })
      })
  )

const components = new Map(pages.map((link, index) => [link.path, lazyPage(link, index)]))

/** The page at an address, as a component whose code loads when it is first shown. `undefined` where there is none. */
export const findPage = (path: string): ReturnType<typeof lazyPage> | undefined => components.get(path)

/** Whether what is at an address can be drawn at once: its code is there, or it is the page of an address without one. */
export const isLoaded = (path: string): boolean => loaded.has(path) || !components.has(path)

export { groups, pages }
