import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

const photo = "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1"

const sizes = [
  { class: "[--avatar-size:--spacing(4)]", src: `${photo}?w=48&h=48&dpr=2&q=80` },
  { class: "[--avatar-size:--spacing(6)]", src: `${photo}?w=72&h=72&dpr=2&q=80` },
  { class: "[--avatar-size:--spacing(8)]", src: `${photo}?w=96&h=96&dpr=2&q=80` },
  { class: "[--avatar-size:--spacing(10)]", src: `${photo}?w=120&h=120&dpr=2&q=80` },
  { class: "[--avatar-size:--spacing(12)]", src: `${photo}?w=144&h=144&dpr=2&q=80` }
]

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-col gap-4").children(
    h.div.class("flex items-center gap-4").children(
      sizes.map((size) =>
        Avatar(h, {
          key: size.src,
          props: { src: size.src },
          view: (avatar) =>
            AvatarRoot(h, avatar, { class: size.class }).children(
              AvatarImage(h, avatar, { alt: "User" }),
              AvatarFallback(h, avatar)?.children("AV")
            )
        })
      )
    ),
    h.div.class("flex items-center gap-4").children(
      sizes.map((size) =>
        Avatar(h, {
          key: size.class,
          view: (avatar) =>
            AvatarRoot(h, avatar, { class: size.class }).children(AvatarFallback(h, avatar)?.children("AV"))
        })
      )
    )
  )
