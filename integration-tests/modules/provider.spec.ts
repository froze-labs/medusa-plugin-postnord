import path from "path"
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import { Modules } from "@medusajs/framework/utils"
import type { IFulfillmentModuleService } from "@medusajs/framework/types"
import { TEST_DB_NAME } from "../database"

jest.setTimeout(60 * 1000)

moduleIntegrationTestRunner<IFulfillmentModuleService>({
  moduleName: Modules.FULFILLMENT,
  dbName: TEST_DB_NAME,
  // Point at the installed Fulfillment Module so the runner creates its tables.
  resolve: path.dirname(require.resolve("@medusajs/fulfillment")),
  moduleOptions: {
    providers: [
      {
        // The built package, as merchants load it: run `npm run build` first.
        resolve: path.dirname(
          require.resolve("@froze-labs/medusa-plugin-postnord/providers/postnord")
        ),
        id: "postnord",
        options: { environment: "test", apiKey: "test-api-key" },
      },
    ],
  },
  testSuite: ({ service }) => {
    describe("PostNord provider registration", () => {
      it("is registered in the Fulfillment Module as postnord_postnord", async () => {
        const providers = await service.listFulfillmentProviders()

        expect(providers).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: "postnord_postnord", is_enabled: true }),
          ])
        )
      })
    })
  },
})
