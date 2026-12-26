# foodratings
Ratings for dishes at restaurants and at home

## Automated checks

Run checks from the development container only:

```bash
npm run check
```

This runs the Node test suite, ESLint, oxlint, and the Vite production compile. Unit tests do not connect to Supabase. Any future database-connected test must use development credentials injected at runtime; never run tests against production.
