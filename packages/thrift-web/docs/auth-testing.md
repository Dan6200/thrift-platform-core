# Storefront auth verification

Run `pnpm --filter thrift-web test:auth:e2e` with Docker, Supabase CLI 2.120.0, and the repository’s `NEXT_PUBLIC_SEARCH` and `NEXT_PUBLIC_SEARCH_KEY` values. Install the pinned browser first with `pnpm --filter thrift-web exec playwright install chromium`. The GitHub Actions **Storefront Auth E2E** workflow runs the same command.

The suite uses an isolated local Supabase project, its Mailpit inbox, and a local Redis instance. It follows the real signup and recovery emails. It also checks failed login, returning to a protected page after successful login, session refresh, and logout. The runner uses ports 55321–55329, 55380, and 3108. It stops its own services at exit.

## Before enabling email flows in production

In Supabase Auth URL Configuration, allow both storefront callback URLs:

- `https://web.thrift-commerce.workers.dev/auth/callback?flow=signup`
- `https://web.thrift-commerce.workers.dev/auth/callback?flow=recovery`

Use the Supabase email confirmation and recovery links in the email templates and configure a production email sender. Customers should open the email link in the browser that requested it so Supabase can complete the PKCE exchange. Verify delivery and both callback flows with disposable accounts on the intended release environment.
