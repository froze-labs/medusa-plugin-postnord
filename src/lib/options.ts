import { z } from "@medusajs/framework/zod"
import { MedusaError } from "@medusajs/framework/utils"

const nonEmpty = z.string().trim().min(1, "must not be empty")

const optionsSchema = z.strictObject({
  /** Which PostNord servers to use. Required, so nobody books live parcels by accident. */
  environment: z.enum(["test", "production"]),
  /** PostNord API key, from PostNord's developer portal. */
  apiKey: nonEmpty,
})

export type PostNordOptions = z.infer<typeof optionsSchema>

/**
 * Validates the plugin's options. Throws a MedusaError (INVALID_DATA) that names every problem
 * but never includes option values, which may be secrets.
 */
export function parsePostNordOptions(input: unknown): PostNordOptions {
  const options = input ?? {}
  const result = optionsSchema.safeParse(options)

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => describeIssue(issue, options))
      .join("; ")
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `PostNord plugin: invalid options: ${problems}`
    )
  }

  return result.data
}

// What each option must be, for messages about a value of the wrong type.
const expectedTypes: Record<string, string> = {
  options: "an object",
  environment: "a string",
  apiKey: "a string",
}

function describeIssue(issue: z.core.$ZodIssue, input: unknown): string {
  if (issue.code === "unrecognized_keys") {
    return issue.keys.map((key) => `${pathOf([...issue.path, key])}: unknown option`).join("; ")
  }

  const path = pathOf(issue.path)
  if (issue.code === "invalid_type" || issue.code === "invalid_union") {
    // Zod does not report the input value, so look it up to tell "missing" from "wrong type".
    if (valueAt(input, issue.path) === undefined) {
      return `${path}: required`
    }
    return `${path}: must be ${expectedTypes[path] ?? "a valid value"}`
  }
  if (issue.code === "invalid_value") {
    if (valueAt(input, issue.path) === undefined) {
      return `${path}: required`
    }
    return `${path}: must be one of ${issue.values.map((v) => JSON.stringify(v)).join(", ")}`
  }
  if (issue.code === "too_small" && issue.origin === "string") {
    return `${path}: must not be empty`
  }
  if (issue.code === "custom") {
    // Only our own refinements produce custom issues, and their messages contain no values.
    return `${path}: ${issue.message}`
  }
  return `${path}: invalid`
}

function valueAt(input: unknown, path: PropertyKey[]): unknown {
  let value = input
  for (const key of path) {
    if (value === null || typeof value !== "object") {
      return undefined
    }
    value = (value as Record<PropertyKey, unknown>)[key]
  }
  return value
}

function pathOf(path: PropertyKey[]): string {
  return path.length ? path.map(String).join(".") : "options"
}
