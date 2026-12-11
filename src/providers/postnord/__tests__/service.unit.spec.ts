import { MedusaError } from "@medusajs/framework/utils"
import PostNordFulfillmentProviderService from "../service"

describe("PostNordFulfillmentProviderService", () => {
  const service = new PostNordFulfillmentProviderService(
    {},
    { environment: "test", apiKey: "test-api-key" }
  )

  it("validates options before Medusa registers the provider", () => {
    expect(() => PostNordFulfillmentProviderService.validateOptions({})).toThrow(
      /PostNord plugin: invalid options/
    )
  })

  it("refuses to start with invalid options", () => {
    expect(() => new PostNordFulfillmentProviderService({}, {} as any)).toThrow(
      /PostNord plugin: invalid options/
    )
  })

  it("has the identifier postnord", () => {
    expect(PostNordFulfillmentProviderService.identifier).toBe("postnord")
  })

  it("offers no fulfillment options yet", async () => {
    await expect(service.getFulfillmentOptions()).resolves.toEqual([])
  })

  it("rejects shipping option data until options are implemented", async () => {
    await expect(service.validateOption({})).resolves.toBe(false)
  })

  it("refuses checkout data until pickup points are implemented", async () => {
    await expect(service.validateFulfillmentData({}, {}, {} as any)).rejects.toMatchObject({
      type: MedusaError.Types.NOT_ALLOWED,
      message: expect.stringContaining("not implemented"),
    })
  })

  it("does not calculate prices yet", async () => {
    await expect(service.canCalculate({} as any)).resolves.toBe(false)
  })

  it("refuses to create fulfillments until booking is implemented", async () => {
    const result = service.createFulfillment({}, [], undefined, {})

    await expect(result).rejects.toBeInstanceOf(MedusaError)
    await expect(result).rejects.toMatchObject({
      type: MedusaError.Types.NOT_ALLOWED,
      message: expect.stringContaining("not implemented"),
    })
  })
})
