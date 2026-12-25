import type { ComposerPart, ComposerValue } from "#lib/composer-document"

/** The clipboard type a copied draft keeps its tokens in, beside the plain text. */
export const COMPOSER_CLIPBOARD_TYPE = "application/x-coss-composer"

/** Reads a copied draft. `null` when it is missing, too large or not a draft: the clipboard is untrusted. */
export function parseComposerClipboard(raw: string): ComposerValue | null {
  if (!raw || raw.length > 100_000) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value) || value.length > 1_000) return null
    const parts: Array<ComposerPart> = []
    for (const part of value) {
      if (!part || typeof part !== "object") return null
      if (part.type === "text" && typeof part.text === "string") {
        parts.push({ type: "text", text: part.text })
        continue
      }
      if (
        (part.type !== "mention" && part.type !== "action") ||
        typeof part.id !== "string" ||
        typeof part.label !== "string" ||
        typeof part.trigger !== "string"
      ) {
        return null
      }
      parts.push({
        type: part.type,
        id: part.id,
        label: part.label,
        trigger: part.trigger,
        ...(typeof part.kind === "string" ? { kind: part.kind } : {}),
        ...(typeof part.data === "string" ? { data: part.data } : {}),
        ...(typeof part.text === "string" ? { text: part.text } : {})
      })
    }
    return parts
  } catch {
    return null
  }
}
