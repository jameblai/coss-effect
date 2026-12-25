import { AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage, AvatarRoot } from "#ui/avatar"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

const people = [
  {
    name: "Frida Kahlo",
    initials: "FK",
    src: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=96&h=96&dpr=2&q=80"
  },
  {
    name: "Nadia Ekman",
    initials: "NE",
    src: "https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=96&h=96&dpr=2&q=80"
  },
  {
    name: "Eli Wren",
    initials: "EW",
    src: "https://images.unsplash.com/photo-1655874819398-c6dfbec68ac7?w=96&h=96&dpr=2&q=80"
  }
]

export const Particle = <Msg>(h: Html.H<Msg>) =>
  AvatarGroup(h, { topmost: "last" }).children(
    people.map(({ initials, name, src }) =>
      Avatar(h, {
        key: name,
        props: { src },
        view: (avatar) =>
          AvatarRoot(h, avatar).children(
            AvatarImage(h, avatar, { alt: name }),
            AvatarFallback(h, avatar)?.children(initials)
          )
      })
    ),
    AvatarGroupCount(h).children("+2")
  )
