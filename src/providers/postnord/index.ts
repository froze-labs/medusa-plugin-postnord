import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import PostNordFulfillmentProviderService from "./service"

export default ModuleProvider(Modules.FULFILLMENT, {
  services: [PostNordFulfillmentProviderService],
})
