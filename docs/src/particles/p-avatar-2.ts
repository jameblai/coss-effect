import { AvatarFallback, AvatarRoot } from "#ui/avatar"
import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

export const Particle = <Msg>(h: Html.H<Msg>) =>
  Avatar(h, {
    view: (avatar) => AvatarRoot(h, avatar).children(AvatarFallback(h, avatar)?.children("LT"))
  })
