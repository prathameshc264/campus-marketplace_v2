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
