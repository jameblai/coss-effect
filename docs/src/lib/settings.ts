import { Effect, Schema } from "effect"
import { Command, Component } from "effect/ui"

export const PackageManager = Schema.Literals(["bun", "npm", "pnpm", "yarn"])
export type PackageManager = typeof PackageManager.Type

/** The two ways an installation section is written: a command that copies the files, or the steps by hand. */
export const Installation = Schema.Literals(["command", "manual"])
export type Installation = typeof Installation.Type

/** What the visitor chose in the tabs of one page, for all of them. */
export const Settings = Schema.Struct({ installation: Installation, packageManager: PackageManager })
export type Settings = typeof Settings.Type

export const defaultSettings: Settings = { installation: "command", packageManager: "pnpm" }

const storageKey = "settings"

export const readSettings = (): Settings => {
  try {
    return Schema.decodeUnknownSync(Schema.fromJsonString(Settings))(localStorage.getItem(storageKey))
  } catch {
    return defaultSettings
  }
}

export const SaveSettings = Command.make(
  "SaveSettings",
  { args: { settings: Settings } },
  ({ settings }) =>
    Effect.sync(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(settings))
      } catch {
        // Without storage the choice lasts for this visit.
      }
    }).pipe(Effect.as(Component.noop))
)
