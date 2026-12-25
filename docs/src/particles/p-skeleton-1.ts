import { Icon } from "#lib/icons"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import { Button } from "#ui/button"
import { Skeleton } from "#ui/skeleton"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

const users = [
  {
    delay: 3000,
    name: "Sarah Johnson",
    initials: "SJ",
    role: "Design Engineer",
    followers: "15k",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&dpr=2&q=80"
  },
  {
    delay: 4000,
    name: "Mark Bennett Andersson",
    initials: "MA",
    role: "Product Designer",
    followers: "8k",
    image: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=80&h=80&dpr=2&q=80"
  },
  {
    delay: 3400,
    name: "Alex Rivera",
    initials: "AR",
    role: "UI/UX Designer",
    followers: "12k",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&dpr=2&q=80"
  }
]

const ParticleMessage = UiSchema.TaggedEnum({
  LoadedUser: { name: Schema.String }
})

// Your request goes here.
const LoadUser = Command.make(
  "LoadUser",
  { args: { delay: Schema.Number, name: Schema.String } },
  ({ delay, name }) => Effect.sleep(delay).pipe(Effect.as(ParticleMessage.LoadedUser({ name })))
)

const UserCard = <Msg>(h: Html.H<Msg>, user: (typeof users)[number]) => [
  Avatar(h, {
    key: user.name,
    props: { src: user.image },
    view: (avatar) =>
      AvatarRoot(h, avatar, { class: "[--avatar-size:--spacing(10)]" }).children(
        AvatarImage(h, avatar, { alt: user.name }),
        AvatarFallback(h, avatar)?.children(user.initials)
      )
  }),
  h.div.class("flex min-w-0 flex-1 flex-col gap-1").children(
    h.h4.class("line-clamp-1 font-medium text-sm").children(user.name),
    h.div.class("flex items-center gap-3 text-muted-foreground text-xs").children(
      h.span.class("truncate").children(user.role),
      h.div.class("flex min-w-0 items-center gap-1").children(
        Icon(h, "users-round", [
          ["path", { d: "M18 21a8 8 0 0 0-16 0" }],
          ["circle", { cx: "10", cy: "8", r: "5" }],
          ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }]
        ], { class: "size-3 shrink-0" }),
        h.span.class("truncate").children(user.followers, h.span.class("max-sm:hidden").children(" followers"))
      )
    )
  ),
  Button(h, { size: "xs" }).children(
    Icon(h, "user-round-plus", [
      ["path", { d: "M2 21a8 8 0 0 1 13.292-6" }],
      ["circle", { cx: "10", cy: "8", r: "5" }],
      ["path", { d: "M19 16v6" }],
      ["path", { d: "M22 19h-6" }]
    ]),
    "Follow"
  )
]

const UserCardSkeleton = <Msg>(h: Html.H<Msg>) => [
  Skeleton(h, { class: "size-10 rounded-full" }),
  h.div.class("flex flex-1 flex-col").children(
    Skeleton(h, { class: "my-0.5 h-4 max-w-54" }),
    h.div.class("flex max-w-54 items-center gap-1").children(
      Skeleton(h, { class: "my-0.5 h-4 w-1/2" }),
      Skeleton(h, { class: "my-0.5 h-4 w-1/2" })
    )
  ),
  Skeleton(h, { class: "h-7 w-19 sm:h-6 sm:w-17" })
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ loaded: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: ($) => $.set({ loaded: [] }).run(...users.map(({ delay, name }) => LoadUser.make({ delay, name }))),
  update: {
    LoadedUser: ($, { name }) => $.evolve({ loaded: [...$.model.loaded, name] })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-92 flex-col gap-6").children(
      users.map((user) =>
        h.div.class("flex items-center gap-4").children(
          model.loaded.includes(user.name) ? UserCard(h, user) : UserCardSkeleton(h)
        )
      )
    )
})
