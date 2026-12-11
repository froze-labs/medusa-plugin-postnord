import {
  AbstractFulfillmentProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { parsePostNordOptions, type PostNordOptions } from "../../lib/options"
import type {
  CreateFulfillmentResult,
  CreateShippingOptionDTO,
  FulfillmentDTO,
  FulfillmentItemDTO,
  FulfillmentOption,
  FulfillmentOrderDTO,
  Logger,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"

type InjectedDependencies = {
  logger?: Logger
}

export type PostNordProviderOptions = PostNordOptions

/**
 * Placeholder PostNord fulfillment provider. It registers with Medusa but does not
 * talk to PostNord yet: it offers no options, rejects shipping options and checkout data,
 * and refuses to book or cancel shipments.
 */
class PostNordFulfillmentProviderService extends AbstractFulfillmentProviderService {
  static identifier = "postnord"

  /**
   * Called by Medusa's provider loader at startup, before the provider is registered, so invalid
   * options stop Medusa from starting instead of failing on first use.
   */
  static validateOptions(options: Record<string, unknown>): void {
    parsePostNordOptions(options)
  }

  protected readonly options_: PostNordProviderOptions

  constructor(_container: InjectedDependencies, options: PostNordProviderOptions) {
    super()
    // Fails Medusa's startup with a readable message when the options are wrong.
    this.options_ = parsePostNordOptions(options)
  }

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return []
  }

  // No PostNord products exist yet, so no shipping option can be valid.
  async validateOption(_data: Record<string, unknown>): Promise<boolean> {
    return false
  }

  async validateFulfillmentData(
    _optionData: Record<string, unknown>,
    _data: Record<string, unknown>,
    _context: ValidateFulfillmentDataContext
  ): Promise<Record<string, unknown>> {
    throw notImplemented("validateFulfillmentData")
  }

  async canCalculate(_data: CreateShippingOptionDTO): Promise<boolean> {
    return false
  }

  async createFulfillment(
    _data: Record<string, unknown>,
    _items: Partial<Omit<FulfillmentItemDTO, "fulfillment">>[],
    _order: Partial<FulfillmentOrderDTO> | undefined,
    _fulfillment: Partial<Omit<FulfillmentDTO, "provider_id" | "data" | "items">>
  ): Promise<CreateFulfillmentResult> {
    throw notImplemented("createFulfillment")
  }

  async cancelFulfillment(_data: Record<string, unknown>): Promise<Record<string, unknown>> {
    throw notImplemented("cancelFulfillment")
  }

  async createReturnFulfillment(
    _fulfillment: Record<string, unknown>
  ): Promise<CreateFulfillmentResult> {
    throw notImplemented("createReturnFulfillment")
  }

  async getFulfillmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getFulfillmentDocuments")
  }

  async getReturnDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getReturnDocuments")
  }

  async getShipmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getShipmentDocuments")
  }

  async retrieveDocuments(
    _fulfillmentData: Record<string, unknown>,
    _documentType: string
  ): Promise<void> {
    throw notImplemented("retrieveDocuments")
  }
}

function notImplemented(method: string): MedusaError {
  return new MedusaError(
    MedusaError.Types.NOT_ALLOWED,
    `PostNord provider: ${method} not implemented yet`
  )
}

export default PostNordFulfillmentProviderService
