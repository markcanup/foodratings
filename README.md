# Food Ratings

Food Ratings is a web app for keeping track of restaurants and dishes, including food eaten at home. Signed-in users can record individual dish ratings and comments, browse their history, and compare restaurants. It can also connect dishes to imported Postmates order items and customizations.

## What the app does

- Add and edit restaurants, including their location, cuisine, comments, and an optional rating override. Otherwise, the restaurant rating is calculated from its dish ratings.
- Add dishes, photos, comments, and dated ratings for individual people. Browse, filter, and sort restaurants and dishes by name, person, rating, and other criteria.
- Link a dish to an imported menu item, one or more customizations, or both. Linking can copy the item name and order date to the dish and its rating.
- Provide administrators with tools to match restaurants to imported merchants and request a Postmates history sync.

## Technology

The app is a client-side JavaScript application. Its main dependencies are:

| Dependency | Purpose |
| --- | --- |
| React and React DOM 19 | User interface and rendering |
| React Router 7 | Client-side navigation |
| Supabase JavaScript client 2 | Authentication, database queries and functions, and image storage |
| Vite 6 and the Vite React plugin | Development server and production builds |
| PostCSS, Tailwind CSS 4, and Autoprefixer | CSS processing |
| ESLint and its React plugins | JavaScript and React linting |

The declared version ranges are in [package.json](package.json), with resolved versions in [package-lock.json](package-lock.json). The automated tests use Node's built-in test runner. The optional Postmates import runs in a separate `postmates-sync` service; the frontend requests syncs through Supabase and does not hold the provider session or server secret.

Supabase provides authentication, PostgreSQL data, database functions, and the `dish-images` storage bucket. The SQL in [supabase/migrations](supabase/migrations) records database changes; [supabase/config.toml](supabase/config.toml) and [supabase/seed.sql](supabase/seed.sql) configure local Supabase development.

## Local development

Use Node.js and npm; the development container uses Node 22. Work from this directory and point the application only at a development Supabase project with the required schema, storage, and a sign-in account configured.

1. Install the locked dependencies:

   ```bash
   npm ci
   ```

2. Provide these Vite environment variables through your development environment or an ignored local environment file:

   | Variable | Value |
   | --- | --- |
   | `VITE_SUPABASE_DATABASE_URL` | Development Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Development project's public anonymous key |

   Vite exposes `VITE_` variables to browser code. Do not put service-role keys, provider credentials, or other secrets in these variables or commit credentials to the repository.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open the URL printed by Vite and sign in with a development account. The included [Containerfile](Containerfile) also runs the Vite development server, with Supabase settings supplied at container startup.

## Automated checks and build

Run checks from the development container:

```bash
npm run check
```

This runs `npm run test` (Node's test runner), `npm run lint` (ESLint), `npm run lint:oxlint` (oxlint), and `npm run build` (the Vite production compile). The current package manifest does not declare oxlint, so the oxlint command requires it to be available in the environment. `npm run preview` serves a previously built app for local preview.

Unit tests do not connect to Supabase. Any future database-connected test must use development credentials injected at runtime; never run tests against production.

## Project layout and further documentation

- [src/components](src/components) contains pages, forms, and UI components; [src/lib](src/lib) contains shared logic.
- [test](test) contains the automated tests.
- [supabase/migrations](supabase/migrations) contains the database migration history.
- [Dish links to ordered menu items](docs/dish-order-linking.md) explains component linking and its database setup.
- [Admin restaurant matching](docs/admin-restaurant-matching.md) covers merchant associations and administrator setup.
- [App-triggered Postmates sync](docs/postmates-sync.md) describes the separate sync service and deployment order.
