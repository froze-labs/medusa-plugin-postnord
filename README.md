# @froze-labs/medusa-plugin-postnord

PostNord fulfillment plugin for [Medusa](https://medusajs.com) 2.

> **Unofficial.** This plugin is not made, endorsed or supported by PostNord. "PostNord" is used
> only to describe which carrier the plugin works with.

## Features

✅ Available · 🚧 Next up · ⏳ Planned

### Shipping services

Booking any of these needs PostNord's booking API, which the plugin does not support yet. The
list covers the PostNord services that can be sent from Finland, with PostNord's product codes.

| Shipping service | Status |
| --- | --- |
| PostNord Service Point (19), delivered to a service point | ⏳ |
| PostNord Parcel Locker (19), delivered to a parcel locker | ⏳ |
| PostNord Home (17), delivered to the recipient's home | ⏳ |
| PostNord Home Attended (17 + V5), the recipient must be present | ⏳ |
| PostNord Parcel (18), delivered to a business address | ⏳ |
| PostNord Pallet (52), to a home or business address | ⏳ |
| PostNord Groupage (83), to a home or business address | ⏳ |

### Features

| Feature | Status |
| --- | --- |
| Configuration checked at startup, with readable errors | ✅ |
| Service-point search for the storefront checkout, by address, postal code or coordinates | 🚧 |
| Chosen service point checked at checkout and saved on the order | 🚧 |
| Service point shown on the order in the Medusa admin | 🚧 |
| Parcel tracking: orders marked delivered automatically | 🚧 |
| Tracking events shown on the order in the Medusa admin | 🚧 |
| Tracking link for the customer | 🚧 |
| Delivery options at the storefront checkout, with estimated delivery times | ⏳ |
| Shipment booking from the Medusa admin | ⏳ |
| Labels as PDF or ZPL | ⏳ |
| Labels for many orders at once | ⏳ |
| Return labels, including QR codes | ⏳ |
| Pickup booking | ⏳ |
| Customs documents (CN22, CN23, proforma and commercial invoice) | ⏳ |
| Dangerous goods declarations | ⏳ |
| Proof of delivery | ⏳ |

## Requirements

- Medusa 2.20 or later
- Node.js 20.19+ or 22.12+ (Medusa 2.23 itself needs Node 22.22+)
- A PostNord customer agreement and an API key from PostNord's developer portal.
- For booking: PostNord asks you to contact them before you start using its booking APIs. In
  Finland the contact is it.fi@postnord.com.

## Installation

```bash
npm install @froze-labs/medusa-plugin-postnord
```

Add the plugin and register its provider with the Fulfillment Module in `medusa-config.ts`. Give
both the same options: the plugin's API routes and jobs read one copy, the fulfillment provider
the other.

```ts
module.exports = defineConfig({
  // ...
  plugins: [
    {
      resolve: "@froze-labs/medusa-plugin-postnord",
      options: {
        environment: process.env.POSTNORD_ENVIRONMENT, // "test" or "production"
        apiKey: process.env.POSTNORD_API_KEY,
      },
    },
  ],
  modules: [
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          // Keep Medusa's default manual provider if you use it.
          {
            resolve: "@medusajs/medusa/fulfillment-manual",
            id: "manual",
          },
          {
            resolve: "@froze-labs/medusa-plugin-postnord/providers/postnord",
            id: "postnord",
            options: {
              environment: process.env.POSTNORD_ENVIRONMENT, // "test" or "production"
              apiKey: process.env.POSTNORD_API_KEY,
            },
          },
        ],
      },
    },
  ],
})
```

Medusa stores the provider as `postnord_postnord` (`<identifier>_<id>`). Enable it for a stock
location in the Medusa admin before creating shipping options with it.

## Configuration

| Option | Required | Description |
| --- | --- | --- |
| `environment` | Yes | `"test"` or `"production"`: PostNord's sandbox or live servers. There is no default, so live parcels are never booked by accident. PostNord documents a sandbox for service points and tracking; for booking it lists only live servers. |
| `apiKey` | Yes | Your PostNord API key, from PostNord's developer portal. |

Booking will also need your PostNord customer number; that option is added together with booking.

Medusa refuses to start if the options are invalid, with a message naming each problem, such as
`PostNord plugin: invalid options: environment: required`. Messages never include option values,
so credentials do not end up in logs. Unknown options are rejected, so typos are caught.

## Local development

```bash
npm install
npm run build   # compile to .medusa/server
npm run lint
```

To try the plugin in your own Medusa app, publish it to the local
[yalc](https://github.com/wclr/yalc) store and add it to the app:

```bash
# in this repository
npx medusa plugin:publish
npm run dev     # medusa plugin:develop: rebuilds and republishes on change

# in your Medusa app
npx medusa plugin:add @froze-labs/medusa-plugin-postnord
```

Then register the provider in the app's `medusa-config.ts` as shown above.

### Tests

```bash
npm run typecheck          # TypeScript, including tests
npm run test:unit
npm run build              # the checks below use the built package
npm run check:exports      # the provider path merchants use resolves
npm run test:integration   # needs a running Postgres
```

The integration tests create and drop a database named `medusa-plugin-postnord-integration`.
Connection settings default to `.env.test` (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`);
exported variables override them.

### Releases

Versions and changelogs are managed with [Changesets](https://github.com/changesets/changesets).
Add a changeset with `npx changeset` in any pull request that changes the published package.

## Repository layout

| Path | Contents |
| --- | --- |
| `src/providers/postnord` | The fulfillment provider (`identifier: "postnord"`) |
| `src/lib` | Shared code, such as plugin option validation |
| `src/api` | Store and admin API routes (planned: service points) |
| `src/jobs` | Scheduled jobs (planned: tracking) |
| `src/workflows` | Workflows exported by the plugin |
| `src/admin` | Admin widgets and pages |
| `src/modules`, `src/links`, `src/subscribers` | Data models, module links, event subscribers |
| `integration-tests` | Tests that run the Fulfillment Module against Postgres |

## Support

This plugin is made and maintained by [Froze Oy](https://froze.fi). Feel free to ask for help,
report a bug or suggest a new feature: email support@froze.fi or
[open an issue](https://github.com/froze-labs/medusa-plugin-postnord/issues).

## License

[MIT](LICENSE) © Froze Oy
