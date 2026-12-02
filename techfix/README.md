# TechFix Mobile Accessories

**Selected theme:** E-Commerce Website (mobile phone accessories), with a full Admin Dashboard.
**Subject:** Web Development, Final Project: Design and Development of an Interactive Website.
**Built with:** HTML5, CSS3 and vanilla JavaScript only. No frameworks, no build step, no backend.

## Project description
TechFix is an online shop where customers browse products, check prices, create accounts, add items to a shopping cart and place orders.
An Admin Dashboard lets the administrator manage products, update prices, monitor inventory, process customer orders, manage accounts, track payments and generate sales reports.

Because the subject has no database, all data (products, users, orders, cart, messages) is stored in the browser's `localStorage` and seeded with sample data on first visit.
Payments, emails and password resets are simulated. Credentials in JavaScript are visible to anyone, so never use real passwords.

## How to run
**Locally:** double-click `index.html` (Chrome, Edge, Firefox or Safari). No server needed.
**Deploy on Vercel (free):**
1. Go to vercel.com, then Add New, then Project, and use "Upload" (or drag this folder onto the Vercel dashboard). You can also push the folder to GitHub and import the repo.
2. Framework preset: **Other**. Build command: leave empty. Output directory: leave empty (the project root).
3. Click Deploy. Your site is live at `https://your-project.vercel.app`.
Netlify works the same way: drag the folder onto app.netlify.com/drop.

## Demo accounts
| Role | Email | Username | Password |
|---|---|---|---|
| Admin | admin@techfix.com | admin | Admin@123 |
| Customer | demo@techfix.com | demo | Demo@123 |
| Customer | maria@example.com | maria | Demo@123 |

Admin pages open at `/admin/index.html` (also linked in the footer and the account menu). New sign-ups are customers.
Promo codes: `TECHFIX10` (10% off), `WELCOME50` (₱50 off ₱500+), `FREESHIP`. Test card: `4242 4242 4242 4242`, any future expiry, any 3-digit CVV.

## Pages
| Requirement | File |
|---|---|
| Home | `index.html` |
| About | `about.html` |
| Products | `products.html` |
| Details / Information | `product.html?id=1` |
| Contact (form) | `contact.html` |
| Login | `login.html` |
| Sign Up | `signup.html` |
| Forgot Password | `forgot-password.html` |
| Cart, Checkout, My Account / Orders | `cart.html`, `checkout.html`, `account.html` |
| Admin Dashboard | `admin/index.html` |

## JavaScript features (more than the required four)
Welcome message on load, live date and time, login validation with success/error messages, sign-up validation with password match and strength meter, show/hide password, forgot-password flow with simulated email and 6-digit code, confirm() dialogs, product search/filter/sort, price calculation, shopping cart with promo codes and shipping, phone-brand compatibility finder, image gallery with zoom, wishlist, quick view, countdown timer, reviews, order tracking, dark/light theme, and an admin dashboard with charts, CSV export and printable reports.

## Admin Dashboard
Dashboard (KPIs, revenue chart, status chart), Products (add, edit, delete, hide, inline price edit), Inventory (stock levels, +/- adjust, low-stock alerts), Orders (filter, update status, print invoice), Accounts (add, suspend, promote, reset password, delete), Payments (ledger, mark paid, refund), Sales reports (date ranges, charts, top products, CSV, print), Messages (contact form inbox), Settings (low-stock threshold, reset demo data).

## Folder structure
```
index.html, about.html, products.html, product.html, contact.html,
cart.html, checkout.html, account.html,
login.html, signup.html, forgot-password.html
admin/index.html
css/style.css, css/admin.css
js/store.js   (data, sample accounts, cart, orders logic)
js/ui.js      (icons, toasts, dialogs, validation, header)
js/shop.js    (storefront pages)   js/auth.js (login, sign up, forgot)   js/admin.js (dashboard)
```

## Images
All pictures are loaded from Unsplash by URL, so nothing needs to be stored in the project. If a picture fails to load, a TechFix placeholder shows instead.
To change a product photo: Admin > Products > Edit > "Image URLs", or edit the `IMG` table at the top of `js/store.js`.

## Notes
Reset all sample data any time from Admin > Settings > Reset everything, or by clearing the site's data in your browser.
