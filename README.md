# Campus Cart

**Ascent Labs · Level 3 Flagship · Option A**  
[Try Campus Cart](https://campus-cart-neon.vercel.app/) · [View source](https://github.com/AkaiAyu/campus-cart) · [Check API health](https://campus-cart-neon.vercel.app/api/health)

Campus Cart helps students at one college sell things they no longer need. A seller can upload a photo of a calculator, set a price and suggest a pickup spot. Buyers can compare listings, save an item and negotiate in a private conversation. Students arrange pickup and payment themselves.

## Try it with two accounts

The public demo uses evaluation mode. Use fictional details and unique test passwords. Reviewers can register without a campus invite. Evaluation data is stored in separate MongoDB collections. The campus configuration supports a college email suffix and invite code. Mailbox ownership verification is a future improvement.

1. **Seller** — Register, open **Sell item** and publish an item with one to four photos, a price, category, condition, pickup spot and description.
2. **Buyer** — Open the site in a private window and register a second account. Search for the seller's item, apply filters and tap the heart. Refresh **Saved** to check that the item stays there.
3. **Both** — Open that listing and select **Message seller**. Reply from **Messages** in the seller window. The visible inbox checks for updates about every five seconds.
4. **Seller** — Open **My listings** to edit the price, mark the item sold or relist it. Sold items disappear from Explore but keep a Sold label in Saved. Deleting a listing also removes its conversations and saved references.

Use a newly created listing for messaging. The sample products illustrate the catalogue and have no active sellers.

## Sample output

A successful request to `GET /api/health` returns `OK`. Here is an excerpt from a guest response to `GET /api/state` showing one sample listing. Prices are in Indian rupees.

```json
{
  "items": [
    {
      "title": "Mountain bike · 21 speed",
      "price": 4500,
      "category": "Cycles",
      "condition": "Good",
      "location": "North Gate",
      "sold": false
    }
  ]
}
```

## Stack and architecture

| Layer | Implementation |
| --- | --- |
| Frontend | React, Vite, CSS and Lucide icons in `src/`. Search, category filtering, price limits, condition and sorting run in the browser. |
| API | Node.js and Express in `app.js`. The local entry point is `server.js`. Vercel routes API requests through `api/market.js`. |
| Database | MongoDB Atlas via the official Node.js driver. Collections store users, sessions, items and messages. Evaluation collections have a separate prefix. |
| Photos | The browser resizes photos before upload. Sharp validates and converts them to WebP. MongoDB stores the bytes with the listing. The API serves images separately from listing metadata. |
| Access control | Salted scrypt password hashes, expiring database sessions, HTTP-only cookies, seller ownership checks and conversation membership checks. |
| Hosting | Vercel serves the Vite build and Node.js function on the same domain. |

## Run locally

Install Node.js 24 with npm and have a local MongoDB instance or Atlas database available.

```sh
git clone https://github.com/AkaiAyu/campus-cart.git
cd campus-cart
npm ci
```

Copy `.env.example` to `.env` in the folder containing `package.json`. On Windows PowerShell run `Copy-Item .env.example .env`. On macOS or Linux run `cp .env.example .env`. Configure your database connection privately, including the database name. For Atlas, allow the developer machine's network and grant the application read/write access to the intended database.

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000). This command builds the frontend once and starts Express. After frontend changes, rebuild with `npm run build`. Use `npm start` to start an existing build.

### Environment variables

| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | Database connection string. Required on Vercel. |
| `EVALUATION_MODE` | Selects isolated reviewer accounts and listings with open registration. |
| `CAMPUS_NAME` | College display name. |
| `SEED` | Controls sample listings in an empty development or evaluation collection. |
| `EMAIL_DOMAIN` | Permitted college email suffix for restricted campus deployments. |
| `CAMPUS_CODE` | Private registration invite for restricted campus deployments. |
| `PORT` | Optional local server port. |
| `NODE_ENV` | Runtime mode. Managed by the hosting platform when deployed. |
| `TRUST_PROXY` | Optional proxy configuration for self-hosted Express. |
| `VERCEL` | Platform-provided deployment indicator. |

Keep credentials in local or hosting environment settings. Never commit a private environment file.

## Testing and deployment

With a local server running against a disposable database and open registration, run `npm test` in another terminal. The test creates three users and checks sign-in, image upload, editing, saved items, private replies, seller permissions, sold status, relisting and deletion. It leaves test users in the database.

For Vercel, import the repository root using the Vite preset. Configure the database connection and either evaluation mode or restricted campus access. Verify that the deployed function can reach Atlas. After deployment check the health endpoint and repeat the two-account walkthrough on the live site.

## Limitations

Listing metadata and conversation history load together. Pagination and incremental message updates would reduce traffic as usage grows. Before a real campus rollout, add email verification, reporting tools and upload quotas.
