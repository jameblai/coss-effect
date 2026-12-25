import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PageHeading } from "../lib/page.ts"

const TableOfContentsMessage = UiSchema.TaggedEnum({ ReachedHeading: { id: Schema.String } })

// Reports each heading that scrolls into the top fifth of the screen.
const FollowHeadings = Mount.makeStream(
  "FollowHeadings",
  { args: { ids: Schema.Array(Schema.String) } },
  (_list: HTMLElement, { ids }) =>
    Stream.callback<string>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) if (entry.isIntersecting) Queue.offerUnsafe(queue, entry.target.id)
          }, { rootMargin: "0% 0% -80% 0%" })
          for (const id of ids) {
            const heading = document.getElementById(id)
            if (heading !== null) observer.observe(heading)
          }
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect())
      )
    )
)

/** The headings of the page, with a mark on the one that is being read. */
export const TableOfContents = Html.component({
  name: "TableOfContents",
  props: Schema.Struct({ headings: Schema.Array(PageHeading) }),
  model: Schema.Struct({ active: Schema.optional(Schema.String) }),
  message: TableOfContentsMessage
}).make({
  init: ({ props }) => ({ active: props.headings[0]?.id }),
  update: { ReachedHeading: (_, { id }) => ({ active: id }) },
  view: (h, model) =>
    h.div.class("z-10 flex flex-col gap-1 py-2 ps-6 pe-4 text-sm").children(
      h.p.class("flex h-7 items-center font-medium text-xs").children("On This Page"),
      h.div
        .class(
          "relative ms-3.5 flex flex-col gap-0.5 before:absolute before:inset-y-0 before:-left-3.25 before:w-px before:bg-border"
        )
        .onMount(
          FollowHeadings({ ids: h.props.headings.flatMap(({ id }) => id ?? []) }).pipe(
            Mount.map((id) => TableOfContentsMessage.ReachedHeading({ id }))
          )
        )
        .children(
          h.props.headings.map(({ id, level, title }) =>
            h.a
              .class(
                "relative py-1 text-[.8125rem] text-sidebar-foreground leading-4.5 no-underline transition-colors before:absolute before:inset-y-px before:-left-3.25 before:w-px before:rounded-full hover:bg-transparent hover:text-foreground data-[active=true]:bg-transparent data-[depth=3]:ps-3.5 data-[depth=4]:ps-5.5 data-[active=true]:text-foreground data-[active=true]:before:w-0.5 data-[active=true]:before:bg-primary"
              )
              .attrs({ "data-active": String(id === model.active), "data-depth": String(level), href: `#${id}` })
              .children(title)
          )
        )
    )
})
