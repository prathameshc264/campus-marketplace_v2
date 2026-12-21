# Campus Market client

## Setup

1. Use Node.js 20.19 or newer.
2. From this directory, install dependencies with `npm install`.
3. Optionally copy `.env.example` to `.env` and set `VITE_API_URL` to the backend API base URL. If unset, the client uses `http://localhost:5000/api` for local development.
4. Start the client with `npm run dev`, or create a production bundle with `npm run build`.

The backend allows `http://localhost:5173` and `http://127.0.0.1:5173` for local development. Set `CLIENT_ORIGIN` to your chosen frontend origin for deployment.

## Authentication

`src/lib/api.js` provides an Axios client and attaches the saved bearer token to every API request. `AuthProvider` exposes `login`, `register`, `logout`, `user`, and authentication/loading state through `useAuth`.

The access token is stored in browser local storage so a refresh can restore the session. At startup, the provider checks it with `GET /auth/me`; an expired or invalid token is removed. Registration accepts a valid email, name, password (8–128 characters), and an optional contact number. If provided, the contact number must contain 8–15 digits and may start with `+`; it is stored privately on the account and not exposed in public listings. Registration intentionally returns a generic message, so users log in after registering.
Email domains may use valid suffixes such as `.co`, `.edu`, or `.com`; an incomplete domain suffix is rejected. This validates address format but does not verify that the mailbox exists.

Local-storage tokens are readable by JavaScript. Before production, use strong XSS protections and consider switching to a server-managed HttpOnly cookie session.

## Browse listings

Visit `/items` to browse the API's paginated listings. Search, category, price range, sort, and page are kept in the URL, so you can reload, bookmark, or share the current results. Search waits 350 ms after typing pauses before it changes the URL and sends a request; this avoids sending a network request for every keystroke. Category, price, and sort changes are immediately reflected in the URL. The browse view expects the API response shape `{ items, pagination: { page, limit, totalItems, totalPages } }`.

## Marketplace actions

Sign in to save or remove active listings, view `/saved`, message sellers at `/messages`, and manage your own listings at `/my-listings`. Listing cards and details open `/items/:id`. Use `/sell` to post and `/items/:id/edit` to edit your own post; seller controls let you mark it sold or delete it after confirmation. The server verifies ownership on each mutation. Add up to five JPEG, PNG, or WebP photos (5 MB each) or use existing HTTPS image URLs.

Buyers can start a private conversation from an active listing. Only its buyer and seller can view or send messages; contact numbers remain private.
