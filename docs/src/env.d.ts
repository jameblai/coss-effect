// A module declared here can't import from a relative path, only name a type by one.
/* oxlint-disable typescript/consistent-type-imports */

declare module "*.md" {
  export const page: import("./lib/page.ts").Page
}

declare module "virtual:docs-pages" {
  /** The pages that exist, in the order of the `meta.json` files. */
  export const groups: ReadonlyArray<import("./lib/page.ts").PageGroup>
}
