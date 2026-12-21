# Campus Marketplace API

## Local setup

1. Use Node.js 20.19 or newer and a running MongoDB instance.
2. From this directory, install dependencies with `npm install`.
3. Set `MONGO_URI` to your MongoDB Atlas connection string and set a private `JWT_SECRET` of at least 32 characters in either `server/.env` (copy `.env.example`) or the repository-root `.env`. If both exist, `server/.env` takes precedence. Keep `.env` private; never paste or commit the URI.
4. Run `npm run dev` for local development or `npm start` to start the API.
5. Run `npm test` for the focused validation and authentication tests.

The API listens on port `5000` by default. `CLIENT_ORIGIN` controls the single frontend origin allowed by CORS.
Registration and login share a limit of 10 requests per IP in a 15-minute window. The in-memory limiter suits a single API instance; deployments with multiple instances should use a shared rate-limit store and configure trusted proxy addresses deliberately.

## Routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API and MongoDB readiness |
| POST | `/api/auth/register` | Public | Create an account with name, email, and password |
| POST | `/api/auth/login` | Public | Log in and receive a bearer token |
| GET | `/api/auth/me` | Signed in | Return the current account |
| GET | `/api/items` | Public | Browse active items with filters and pagination |
| GET | `/api/items/:id` | Public | Read an item |
| POST | `/api/items/images` | Signed in | Upload up to five listing images |
| POST | `/api/items` | Signed in | Create an item listing |
| GET | `/api/items/mine` | Signed in | List the current seller's items |
| PATCH | `/api/items/:id` | Owner only | Edit an item's listing fields |
| PATCH | `/api/items/:id/sold` | Owner only | Mark the item sold |
| DELETE | `/api/items/:id` | Owner only | Delete the item |
| GET | `/api/users/me/saved` | Signed in | List saved items |
| PUT | `/api/users/me/saved/:itemId` | Signed in | Save an active item |
| DELETE | `/api/users/me/saved/:itemId` | Signed in | Unsave an item |
| GET | `/api/messages/conversations` | Signed in | List the current user's conversations |
| POST | `/api/messages/items/:itemId` | Signed in | Start or retrieve a conversation about an active listing |
| GET | `/api/messages/conversations/:conversationId/messages` | Participants only | Read a conversation |
| POST | `/api/messages/conversations/:conversationId/messages` | Participants only | Send a message |

Use the `Authorization: Bearer <token>` header for signed-in routes. Item browsing accepts `search`, `category`, `minPrice`, `maxPrice`, `status`, `page`, and `limit`; the default status is `active`. The maximum page size is 50. Item conditions are `new`, `like-new`, `good`, or `fair`. Listings may use up to five HTTPS image URLs or uploaded JPEG/PNG/WebP files up to 5 MB each. Uploaded files are stored under `server/uploads` on the local filesystem and served at `/uploads`; the directory is excluded from Git. This is suitable only for local/single-server MVP use: production should use durable object storage, since local files may be lost on redeploy and are not shared across instances. Messages are plain text and limited to 2000 characters.

Registration returns a generic success message without a session token; call the login route afterward. This keeps the response the same whether an email was newly registered or already existed.

## Listing indexes

The Item model defines two query indexes:

- `item_text_search` is a text index on title and description. It lets MongoDB search listing words without scanning every item.
- `item_status_category_price_created` indexes status, category, price, and creation time together. It helps narrow listings by active/sold status, category, and price range, then supports recent-first results.

Run `npm run db:indexes` from this directory after setting `MONGO_URI`. It checks live Atlas index definitions and creates either of these indexes if missing. The script does not print the URI. MongoDB allows only one text index per collection.

## Demo data

The seed fixtures contain five fictional `example.edu` accounts and 40 active listings: eight each for books, cycles, laptops, electronics, and calculators. To insert or refresh them in the database selected by `MONGO_URI`, review that URI locally and run:

```powershell
npm run db:seed -- --confirm
```

The `--confirm` flag is required. The script upserts fixed demo IDs, so rerunning it updates the same five users and 40 listings instead of adding duplicates. Demo passwords are intentionally public and must never be used for real accounts:

| Email | Password |
| --- | --- |
| `maya.shah@example.edu` | `BooksDemo123!` |
| `arjun.patel@example.edu` | `CycleDemo123!` |
| `nina.rao@example.edu` | `LaptopDemo123!` |
| `dev.mehta@example.edu` | `GadgetDemo123!` |
| `sara.khan@example.edu` | `CalcDemo123!` |

Use a development database, not production. The seed command writes to whichever database `MONGO_URI` names; it does not run as part of the server startup or tests.
