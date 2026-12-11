import path from "path"
import { moduleProviderLoader } from "@medusajs/framework/modules-sdk"
import { createMedusaContainer } from "@medusajs/framework/utils"

const providerPath = path.dirname(
  require.resolve("@froze-labs/medusa-plugin-postnord/providers/postnord")
)

function loadProvider(options: Record<string, unknown>) {
  return moduleProviderLoader({
    container: createMedusaContainer(),
    providers: [{ resolve: providerPath, id: "postnord", options }],
    registerServiceFn: async () => {},
  })
}

describe("PostNord provider options at startup", () => {
  it("makes Medusa's provider loader fail on invalid options, without leaking values", async () => {
    const loading = loadProvider({ apiKey: "SECRET999" })

    await expect(loading).rejects.toThrow("PostNord plugin: invalid options: environment: required")
    await expect(loading).rejects.not.toThrow("SECRET999")
  })

  it("loads with valid options", async () => {
    await expect(
      loadProvider({ environment: "test", apiKey: "test-api-key" })
    ).resolves.not.toThrow()
  })
})
