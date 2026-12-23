# Campus Marketplace

A full-stack MERN web app where college students can buy and sell second-hand items such as books, cycles, laptops and calculators.

Students usually sell things through WhatsApp groups, where posts get buried within hours, can't be searched or filtered, and nobody knows whether an item is still available. Campus Marketplace gives students one searchable place to list items, browse them by category and price, and save the ones they like.

## 2. Features and Functionality

**Accounts**
- Register and log in with a complete email address and password
- Add an optional contact number; it stays private and is not shown on listings

**Listings**
- Create, edit, mark as sold, and delete your own listings
- Upload up to five JPEG, PNG, or WebP photos per listing (5 MB per image), or use HTTPS image links
- Manage your own posts in one place

**Browse and discover**
- Browse, search, sort, and filter listings by category and price
- Save listings to view later

**Communication**
- Contact sellers through private buyer–seller conversations

**Experience**
- Responsive layout for desktop and mobile
  
## 3. Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB (Atlas) with Mongoose |
| Authentication | JWT bearer tokens |
| Image uploads | Multer |
| AI development tool | Code0 (VS Code extension) |

## 4. Application Architecture

The React client communicates with the Express REST API. The API validates requests, checks authentication and listing ownership, and reads or writes marketplace data through Mongoose. MongoDB stores user accounts, listings, saved items, conversations, and messages.

### Request flow

| Layer | Role |
|---|---|
| React client | Single-page application the user interacts with |
| Axios | Sends requests to the API and attaches the login token |
| Express REST API (Node.js) | Validates requests, checks authentication and ownership |
| Mongoose | Reads and writes data through models |
| MongoDB | Stores users, listings, saved items, conversations and messages |

### Client (`client/`)

| Folder | Purpose |
|---|---|
| `src/pages/` | Browse, listing, account, and messaging screens |
| `src/components/` | Shared layout, listing cards, and forms |
| `src/context/` | Authentication state |
| `src/lib/` | API client and validation helpers |

### Server (`server/`)

| Folder | Purpose |
|---|---|
| `src/routes/` | API route definitions |
| `src/controllers/` | Request handling and business logic |
| `src/models/` | Mongoose models |
| `src/middleware/` | Authentication and image-upload middleware |
| `src/validators/` | Request validation |

### Image storage

Uploaded images are stored in `server/uploads` on the local filesystem. This is suitable for local development and a single-server demo; use durable object storage before production because local files may be lost during redeploys.

## 5. Setup and Installation

### Requirements

| Requirement | Details |
|---|---|
| Node.js | 20.19 or newer |
| Database | MongoDB running locally, or a MongoDB Atlas database |
| Git | To clone the repository |

### Clone and install

Run these commands from the repository root:

```powershell
git clone https://github.com/prathameshc264/campus-marketplace_v2.git
cd campus-marketplace_v2
npm --prefix server install
npm --prefix client install
```

### Configure the server

Copy the example environment file:

```powershell
Copy-Item server/.env.example server/.env
```

On macOS or Linux: `cp server/.env.example server/.env`

Edit `server/.env` and fill in your own values:

| Variable | Description |
|---|---|
| `MONGO_URI` | Connection string for your development database |
| `JWT_SECRET` | A private secret of at least 32 characters |
| <other variables in `server/.env.example`, e.g. `PORT`, `CLIENT_URL`> | <what each does> |

Keep `.env` files private and never commit them.

### Configure the client (optional)

The client defaults to `http://localhost:5000/api`. To use another API address, copy `client/.env.example` to `client/.env` and update `VITE_API_URL`.

## 6. Running the Application

Start the backend in one terminal:

```powershell
npm --prefix server run dev
```

Start the frontend in another terminal:

```powershell
npm --prefix client run dev
```

Open http://localhost:5173 in your browser. Keep both terminals running while using the app.

### Optional: demo data

Populate a development database with demo listings:

```powershell
npm --prefix server run db:seed -- --confirm
```

Check that `MONGO_URI` points to a development database before seeding. Demo login: <email and password from `server/README.md`; these are public sample credentials>.

### Tests and production build

```powershell
npm --prefix server test
npm --prefix client run build
```
## 7. Screenshots and Demo

| Home | Home (features) |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Home page, second section](docs/screenshots/home2.png) |

| Login / Sign up | Browse products |
|---|---|
| ![Login and sign up](docs/screenshots/LoginSignUp.png) | ![Products with filters](docs/screenshots/Products.png) |

| Create listing | Product details |
|---|---|
| ![Create listing](docs/screenshots/Listing.png) | ![Product details](docs/screenshots/Product_view.png) |

| Messaging |
|---|
| ![Buyer-seller conversation](docs/screenshots/Message.png) |

## 8. AI Development Experience (Code0)

I used **Code0** as an AI coding assistant throughout the development of **Campus Marketplace**, covering initial planning, implementation, testing, troubleshooting, and documentation.

### Workflow & Product Decisions
At the start of the project, I used Code0 to turn the marketplace idea into a practical development plan for the backend structure and core student flows (registration, creating listings, browsing and searching items, saving favorites, and managing posts).

After the initial setup, I worked feature by feature: describing requirements, reviewing proposed approaches, making product decisions, and verifying changes. Key product decisions I set included accepting any properly formed email domain and keeping contact numbers optional and private.

### Key Areas Where Code0 Assisted
- **Backend & API Development:** Built authentication and listing functionality, request validation, search with category/price filters, sorting, pagination, and seller-only edit, delete, and sold actions.
- **Browse Page Development:** Connected the React browse page to the live API response and implemented debounced search, URL-synced filters, pagination, and loading, empty, and error states.
- **CORS Troubleshooting:** Investigated signup and login failures, traced the issue to a mismatch between the browser's local origin and the API's CORS allowlist, and updated the configuration to support both local addresses.
- **Registration Improvements:** Added optional contact-number validation and refined email validation so complete domains (such as `.co`, `.edu`, and `.com`) are accepted while incomplete addresses are rejected.
- **Messaging:** Implemented private buyer–seller conversations, an inbox and conversation UI, and participant access checks so only the buyer and seller can access their threads.
- **Photo Uploads & UI Polish:** Added listing image uploads with previews, removal controls, file type and size limits, responsive UI refinements, and reduced-motion support.

### Verification & Known Limitations
- **Testing & Builds:** Used Code0 to add and run backend tests covering validation, CORS behavior, messaging access rules, and image uploads, and ran the client production build (`npm --prefix client run build`) to confirm the frontend compiles cleanly. Test results and build outputs were used to catch and fix issues during development.
- **Role & Ownership:** Code0 supported code generation and troubleshooting, while I directed product decisions, reviewed changes, and ran verification steps.
- **Known Limitations:** Some end-to-end browser flows still require manual testing, and uploaded images are currently stored locally in `server/uploads`, so production deployment would require durable object storage.

## 9. Code0 Tasks

### Task 1: Planning and application understanding
- **Prompt:** Asked how to build a campus marketplace with MERN (accounts, listings, search and filters, saved items, seller-only edit/delete).
- **How Code0 helped:** Proposed an MVP scope (no payments or chat), the React/Express/MongoDB structure with `User` and `Item` models, and a build order.
- **What I verified independently:** Checked the plan against the assessment requirements and cut anything outside the 72-hour scope
- **Outcome:** A clear plan that I followed for this project.

<details open><summary>Screenshot</summary>

![Planning prompt and answer](docs/code0/prompt_1.png)
</details>

### Task 2: Database integration (indexes and seed data)
- **Prompt:** ok now lets make database part. make sure the app connects to my MongoDB Atlas using the MONGO_URI in my .env. then check if the listings have indexes for searching by text and for filtering by category and price, and add them if they're missing. also write a seed script that puts a few demo users and around 40 realistic campus listings in the database of books, cycles, laptops, electronics, calculators. tell me how to run it, and explain in simple words why each index helps.

- **Outcome:** Approach
First update server/src/config/env.js and server/.env.example to use MONGO_URI, documenting that the actual Atlas URI belongs only in the ignored server/.env; never print or read that secret while working. Review and adjust server/src/models/Item.js indexes so text search and the status/category/price browse patterns have suitable keys. Add a non-destructive server/scripts/ensure-indexes.js and db:indexes package script that compare live index key patterns, create only missing indexes, and report names/key summaries without credentials. Document the Atlas setup and index behavior in server/README.md.

Then add deterministic fixture data and an opt-in server/scripts/seed.js that upserts five fictional demo accounts and 40 listings (eight each for books, cycles, laptops, electronics, and calculators). Use stable IDs so reruns update the same demo records, store demo passwords as hashes, require an explicit --confirm flag before writing, and never print the connection URI. Add tests for fixture counts/categories and document the demo credentials, seed command, and warning to remove or change demo accounts before exposing the database.


- **What I verified independently:**  ran `npm run db:indexes`, ran the seed, confirmed the users, listings and indexes in Atlas, tested search and filters in Thunder Client


### Task 3: UI enhancing
<details open><summary>Screenshot</summary>

![Database prompt and plan](docs/code0/prompt4.png)
</details>

### Task 4: Component development (browse page)
- **Prompt:** Asked for a `/items` browse page with a listing card, a debounced search box, category, price and sort filters kept in the URL, pagination, and loading, empty and error states.
- **How Code0 helped:** Built the card, filter bar and pagination components and explained how the search delay and URL filters work.
- **What I verified independently:** watched the Network tab to confirm one request per pause in typing, tested filters and page 2, checked phone width, edited a label myself
- **Outcome:** A working, shareable browse page connected to the real API.

<details open><summary>Screenshot</summary>

![Browse page prompt](docs/code0/prompt4.png)
</details>

### Task Section in Code0

- The Tasks section in Code0 helped me organize the project into manageable steps instead of treating it as one large coding request.I could track which tasks were pending, in progress, or complete, and see the test or build evidence for completed work. This made it easier to follow the development sequence, review progress, and verify that each part worked before moving on.

<details open><summary>Screenshot</summary>

![Client flows plan](docs/code0/task.png)
</details>

### Git Tree And graph
-The Git tree helped me navigate the project by showing how its files are organized. I could distinguish the React client from the Express server and find the relevant pages, API routes, models, and tests when working on a feature.
<details open><summary>Screenshot</summary>

![Git Tree](docs/code0/git_tree.png)
</details>

-The Git graph helped me follow the project’s commit history and see how changes fit together over time. It made it easier to track feature work, review commits, and confirm that the completed changes were pushed to the main branch on GitHub. Together, the tree and graph made the codebase and its development history easier to understand.
<details open><summary>Screenshot</summary>

![Graph](docs/code0/graph.png)
</details>

