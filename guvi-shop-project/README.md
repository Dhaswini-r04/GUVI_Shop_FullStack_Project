# GUVI Shop — E-commerce Major Project

A responsive front-end shopping website inspired by the screen flow shown in the supplied PDF. It is built with HTML, CSS and vanilla JavaScript so it can be opened in VS Code without installing packages.

## Features
- Responsive storefront and product categories
- Product search, category filtering and sorting
- Product cards with ratings, discounts and wishlist hearts
- Add-to-cart, quantity controls, remove item, subtotal and shipping calculation
- Demo checkout with delivery form validation and order confirmation
- Local browser storage for cart, products, wishlist, demo accounts and orders
- Sign-in / create-account demo flow
- Order history and status tracking
- Admin dashboard with add, edit and delete product actions
- Admin order status management and CSV export
- Newsletter demo interaction and toast notifications

## Run it
1. Extract the ZIP file.
2. Open the `guvi-shop-project` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code **Live Server** extension and choose **Open with Live Server**.

No build command is required.

## Important project notes
- This is a functional **front-end prototype**, not a production commerce system. Data is saved in the current browser's `localStorage` and does not sync between devices.
- Authentication is only a classroom demo; passwords are stored locally and are not securely hashed. The admin panel is not protected by server-side authorization.
- Checkout is simulated. No payment gateway, real order fulfilment, email service, or backend database is connected. Do not enter real passwords or payment details.
- Product photography loads from Unsplash URLs, so internet access is needed for those images. If an image fails, a shopping-bag fallback is shown.

## Suggested next steps for a production-grade major project
Connect a backend (for example Node.js + Express), a database (MongoDB/MySQL), hashed-password authentication, role-based admin access, validated API routes, secure image uploads, and a real payment gateway in test mode.

## Backend API (Node.js + Express + MongoDB)

The `backend/` folder contains a REST API for registration/login, product browsing and admin product management, database-backed orders, stock checks, order history, and admin order-status updates. The existing storefront is still the original browser-storage demo; the backend API is supplied separately and the frontend must be connected to these endpoints before the whole site uses database data end-to-end.

### Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas database

### Start the backend
1. Open a terminal in the `backend` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI`, a long random `JWT_SECRET`, and a new strong `ADMIN_PASSWORD`. Do not share `.env` or commit it.
4. Ensure MongoDB is running and the URI is correct.
5. Run `npm run seed` to add sample products and create the configured admin if it does not exist.
6. Run `npm run dev` (or `npm start`). API base URL: `http://localhost:5000/api`.
7. Test `http://localhost:5000/api/health` and `http://localhost:5000/api/products` in a browser.

### API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Create customer account |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Signed-in | Current account |
| GET | `/api/products` | Public | List/search/filter/sort products |
| GET | `/api/products/:id` | Public | Product details |
| POST | `/api/products` | Admin | Create product |
| PATCH | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Archive product |
| POST | `/api/orders` | Signed-in | Create order and decrement stock |
| GET | `/api/orders/mine` | Signed-in | Current user's orders |
| GET | `/api/orders` | Admin | List orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

For protected routes send `Authorization: Bearer YOUR_JWT_TOKEN`. Order creation expects `items: [{"productId":"MONGODB_PRODUCT_ID","quantity":1}]` plus `shippingAddress` with `name`, `email`, `phone`, `address`, `city`, and `postalCode`. The server calculates prices and shipping; it does not trust client-supplied totals.

### Important
- The API uses hashed passwords, JWT auth, role checks, input validation, Helmet, and login rate limiting as a classroom project baseline.
- Real card payments are not implemented. `demo` is not a real payment gateway; `cod` is a simulated cash-on-delivery option.
- MongoDB transactions require a replica set (MongoDB Atlas supports this). If running MongoDB locally, configure a single-node replica set for checkout transactions.
- Before deployment, set production secrets and allowed origins, add tests, logging/monitoring, image upload storage, email verification/password reset, and payment-provider integration. Do not use the example admin credentials in production.
- The existing frontend does not automatically call this API yet. Connecting its product/auth/cart/checkout screens to these endpoints is a separate integration step.
