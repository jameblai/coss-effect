import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Avatar(h, {
    props: { src: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80" },
    view: (avatar) =>
      AvatarRoot(h, avatar).children(
        AvatarImage(h, avatar, { alt: "Luke Tracy" }),
        AvatarFallback(h, avatar)?.children("LT")
      )
  })
