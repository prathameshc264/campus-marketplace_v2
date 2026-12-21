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

I used Code0 as an AI coding assistant for planning, implementation, testing, troubleshooting and documentation of Campus Marketplace. I asked for the backend plan first, and Code0 went on to build the first version of the API in one large step. After that I worked feature by feature: I described what I wanted, read the changes in Source Control, ran the app myself, and decided what to keep or fix.

Code0 wrote most of the first drafts of the code. My part was deciding the scope and behaviour (for example, accepting any properly formed email domain, and keeping the contact number optional and private), checking results, and directing fixes. [One thing I checked or changed myself: <your real example>.]

I verified the work by <what you really did: running the automated tests, testing the endpoints in Thunder Client, checking the data and indexes in MongoDB Atlas, and walking through the app in the browser as two different users>. The specific tasks are listed in Section 9.

Known gaps: <only what's true, e.g. some end-to-end browser flows are only manually tested, and uploaded images are stored on local server storage, so deployment would need durable object storage>.
