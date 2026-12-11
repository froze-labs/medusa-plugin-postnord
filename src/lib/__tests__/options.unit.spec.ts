import { MedusaError } from "@medusajs/framework/utils"
import { parsePostNordOptions } from "../options"

const valid = { environment: "test", apiKey: "test-api-key" }

function parseError(input: unknown): MedusaError {
  try {
    parsePostNordOptions(input)
  } catch (error) {
    return error as MedusaError
  }
  throw new Error("expected parsePostNordOptions to throw")
}

describe("parsePostNordOptions", () => {
  it("accepts the minimal options", () => {
    expect(parsePostNordOptions(valid)).toEqual(valid)
  })

  it("accepts the production environment", () => {
    expect(parsePostNordOptions({ ...valid, environment: "production" }).environment).toBe(
      "production"
    )
  })

  it("trims whitespace around the API key", () => {
    expect(parsePostNordOptions({ ...valid, apiKey: "  test-api-key\n" }).apiKey).toBe(
      "test-api-key"
    )
  })

  it("rejects missing options as invalid data", () => {
    const error = parseError(undefined)
    expect(error).toBeInstanceOf(MedusaError)
    expect(error.type).toBe(MedusaError.Types.INVALID_DATA)
  })

  it("names a missing API key", () => {
    expect(parseError({ environment: "test" }).message).toContain("apiKey: required")
  })

  it("rejects a blank API key", () => {
    expect(parseError({ ...valid, apiKey: "   " }).message).toContain(
      "apiKey: must not be empty"
    )
  })

  it("reports an API key of the wrong type without revealing it", () => {
    const message = parseError({ ...valid, apiKey: 987654321 }).message
    expect(message).toContain("apiKey: must be a string")
    expect(message).not.toContain("required")
    expect(message).not.toContain("987654321")
  })

  it("names a missing environment", () => {
    expect(parseError({ apiKey: "test-api-key" }).message).toContain("environment: required")
  })

  it("rejects an unknown environment", () => {
    expect(parseError({ ...valid, environment: "staging" }).message).toContain(
      'environment: must be one of "test", "production"'
    )
  })

  it("rejects unknown keys so typos are caught", () => {
    expect(parseError({ ...valid, apiKye: "x" }).message).toContain("apiKye: unknown option")
  })

  it("rejects options this plugin does not have", () => {
    const message = parseError({
      ...valid,
      customerNumber: "1234567",
      tracking: { username: "shop-user", password: "s3cret" },
    }).message
    expect(message).toContain("customerNumber: unknown option")
    expect(message).toContain("tracking: unknown option")
    expect(message).not.toContain("s3cret")
  })

  it("never includes the API key in error messages", () => {
    const message = parseError({ ...valid, apiKey: "secret-key-xyz", environment: "live" })
      .message
    expect(message).toContain("environment")
    expect(message).not.toContain("secret-key-xyz")
  })

  it("asks for an object when the options are not one", () => {
    expect(parseError("test-api-key").message).toContain("options: must be an object")
  })

  it("starts error messages with the plugin name", () => {
    expect(parseError({}).message).toMatch(/^PostNord plugin: invalid options/)
  })
})
