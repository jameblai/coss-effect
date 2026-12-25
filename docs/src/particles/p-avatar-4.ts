import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-center gap-4").children(
    ["rounded-md", "rounded-xl", "rounded-full"].map((radius) =>
      Avatar(h, {
        key: radius,
        props: { src: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80" },
        view: (avatar) =>
          AvatarRoot(h, avatar, { class: radius }).children(
            AvatarImage(h, avatar, { alt: "User" }),
            AvatarFallback(h, avatar)?.children("AV")
          )
      })
    )
  )
