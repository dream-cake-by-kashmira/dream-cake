# Dream Cake by Kashmira

Full-stack custom cake showcase and owner management studio for **Dream Cake by Kashmira**, built purely with **Next.js 16 App Router**, **React 19**, **Tailwind CSS v4**, **MongoDB Atlas (Mongoose)**, **Cloudinary**, **Clerk**, and **WhatsApp Click-to-Chat**.

---

## Architecture Overview

- **Unified Next.js App (`/src`)**:
  - Server Components (`src/app/**`) read directly from MongoDB Atlas (`src/lib/server/products-repo.ts`) with automatic graceful fallback to local demo data when `MONGODB_URI` is not set.
  - Route Handlers (`src/app/api/**`) serve public catalog endpoints and Clerk-verified admin CRUD + Cloudinary upload endpoints (`POST /api/admin/upload`).
- **Authentication (`src/proxy.ts`)**: Initializes Clerk request context; the admin page and each admin API route enforce authentication and owner authorization at the resource.
- **Database (`src/lib/server/product-model.ts`)**: MongoDB Atlas via Mongoose (`previousSlugs`, `variants`, `flavors`, `toppings`, `itemType`, `allowsCustomName`).
- **Media Storage (`src/lib/server/cloudinary.ts`)**: Direct server-side upload to Cloudinary (`dream-cake-kashmira` folder).
- **Owner Auth (`src/lib/server/auth.ts`)**: Strictly verifies Clerk sessions and enforces `ADMIN_EMAIL` (default `dreamcake032@gmail.com`) / `ADMIN_CLERK_USER_ID`.
- **Ordering (`src/lib/whatsapp.ts`)**: Direct WhatsApp Click-to-Chat links with `₹` price breakdown, weight/pack size, flavour, custom name text, toppings, customer instructions, and self-pickup location.

---

## Project Structure

```text
├── public/images/                   # Brand logo
├── public/assets/images/            # Storefront bakery photos
└── src/
    ├── app/
    │   ├── api/                     # Pure Next.js Route Handlers
    │   │   ├── health/route.ts
    │   │   ├── products/            # Public paginated catalog, featured & slug lookup
    │   │   └── admin/               # Clerk-protected stats, CRUD & Cloudinary upload
    │   ├── page.tsx                 # Homepage (Hero, Top Cakes, About, Contact)
    │   ├── cakes/page.tsx           # Full bakery collection (20-item incremental loading)
    │   ├── cakes/[slug]/page.tsx    # Customizer & detail page (resolves renamed slugs)
    │   └── admin/                   # Protected Owner Studio & Clerk sign-in
    ├── components/
    │   ├── storefront/              # Header, Hero, CakeCard, Collection, Customizer, Footer
    │   ├── admin/                   # AdminDashboard, CakeForm, OptionLibraryManager
    │   └── ui/                      # UI primitives
    ├── lib/
    │   ├── server/                  # MongoDB, Cloudinary, Clerk auth, Zod validation, repo
    │   └── *.ts                     # Pricing, WhatsApp builder, local studio catalog, tests
    └── proxy.ts                     # Next.js 16 Clerk route proxy
```

---

## Environment Variables (`.env`)

Create a local `.env` file and configure the values below. The file is ignored by Git; do not commit credentials.

```env
# MongoDB Atlas & Cloudinary (Server Only)
MONGODB_URI=""
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
ADMIN_EMAIL="dreamcake032@gmail.com"
ADMIN_CLERK_USER_ID=""

# Storefront Social & WhatsApp Links
NEXT_PUBLIC_WHATSAPP_NUMBER=""
NEXT_PUBLIC_INSTAGRAM_URL=""
NEXT_PUBLIC_FACEBOOK_URL=""
APP_URL="http://localhost:3000"
```

For production deployments, add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `ADMIN_EMAIL` to the hosting provider's environment settings for the Production environment, then redeploy. The publishable and secret keys must belong to the same Clerk application. Add the values to Preview as well if preview deployments need admin access.

---

## Freelance Project

Designed and built by [Sk Nasim Ali](https://dev-nasim.vercel.app/).

- [Portfolio](https://dev-nasim.vercel.app/)
- [GitHub](https://github.com/DevNasim01)
- [LinkedIn](https://www.linkedin.com/in/sk-nasim-ali/)

## Local Development & Tests

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for Admin Studio.

Run unit tests and checks:

```bash
npx --yes tsx --test src/lib/*.test.ts src/lib/server/*.test.ts
npx tsc --noEmit --incremental false
npm run lint
```
