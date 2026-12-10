<div align="center">

# Rick & Morty Explorer

Browse every character, episode and location in _Rick and Morty_, built on a public GraphQL API.

[![CI](https://github.com/BogdanStanescu/rick-and-morty/actions/workflows/ci.yml/badge.svg)](https://github.com/BogdanStanescu/rick-and-morty/actions/workflows/ci.yml)

[Live demo](https://rick-and-morty-two-amber.vercel.app) · [What it does](#what-it-does) · [How it works](#how-it-works) · [Run it locally](#run-it-locally)

Case study: [bogdanstanescu.com/projects/rick-and-morty-explorer](https://bogdanstanescu.com/projects/rick-and-morty-explorer) · Crafted with ❤️ by [Bogdan Stanescu](https://bogdanstanescu.com)

</div>

A Next.js app for browsing every character, episode and location in _Rick and Morty_ and following the links between them. It reads from the public [Rick and Morty GraphQL API](https://rickandmortyapi.com/graphql).

![The characters page: a grid of character cards showing name, species and status](docs/characters.png)

## What it does

The API describes a small graph: characters appear in episodes and live in locations. The app makes that graph browsable.

- **Paginated lists** of characters, episodes and locations.
- **A detail page for each one.** A character shows status, species, gender, origin, last known location and every episode they appear in. An episode lists its cast. A location lists its residents.
- **Cross-links.** Cast members and residents link to their character page, so you can move through the data without going back to a list.
- **Explicit states.** Every list and detail page shows the same loader while it fetches and the same error message when a request fails. The lists and the episode and location pages also show an empty state when nothing comes back.

![Rick Sanchez's page: his photo, status, species, gender, origin and last known location, above a grid of every episode he appears in](docs/character.png)

## How it works

```mermaid
flowchart LR
    Page["Route component<br/>app/**/page.tsx"] -- "useQuery(query, variables)" --> Apollo["Apollo Client<br/>normalised in-memory cache"]
    Apollo -- "POST /graphql" --> API["rickandmortyapi.com"]
    API -- "JSON" --> Apollo
    Apollo -- "loading, error or data" --> Page
```

| Layer     | Choice                                                       |
| --------- | ------------------------------------------------------------ |
| Framework | Next.js 14 (App Router), React 18, TypeScript in strict mode |
| Data      | Apollo Client 3 against the public GraphQL endpoint          |
| UI        | Chakra UI 2                                                  |
| Tests     | Vitest, Testing Library, Apollo `MockedProvider`             |
| Delivery  | GitHub Actions (lint, tests, build) and Vercel (hosting)     |

```text
app/          Routes: the home page, three lists and three detail pages
components/   Shared pieces: header, footer, pagination, loader, error, empty state
graphql/      Queries, plus the fragments they share
libs/         The Apollo Client instance
providers/    Apollo and Chakra providers, mounted once in the root layout
types/        The shapes the queries return
tests/        Component and page tests
```

## Key decisions and trade-offs

**A page you have already visited comes from Apollo's cache, without a second request.** Every route is a client component that fetches its data with `useQuery` ([example](app/characters/page.tsx)) through one client configured in [`libs/apollo-client.ts`](libs/apollo-client.ts). That one hook gives each route its loading, error and data. The cost of fetching on the client is that the server-rendered HTML holds no data, so the first paint is a spinner and crawlers see no content.

**Adding a field to an episode means editing one fragment.** `PaginationInfo`, `EpisodeFields` and `LocationFields` live in [`graphql/fragments`](graphql/fragments), and the list and detail queries in [`graphql/queries`](graphql/queries) share them.

**The current page lives in component state.** Each list page keeps its page number in `useState`, the simplest option, and passes it to the Previous and Next buttons in [`components/pagination.tsx`](components/pagination.tsx). The trade-off is that the page number is missing from the URL, so a refresh or a shared link starts again at page one.

**Types are written by hand.** The files in [`types`](types) mirror the fields each query selects. That is manageable for three resources, but nothing checks them against the API schema.

**Tests run fast and offline against a mocked GraphQL layer.** The page tests render the real route components inside Apollo's `MockedProvider` ([`tests/characters-page.test.tsx`](tests/characters-page.test.tsx)). They give the same result every run, but they would not notice if the live API changed its schema.

## Run it locally

You need Node.js 22 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000). The API is public, so there are no environment variables or keys to set up.

| Command      | What it does                       |
| ------------ | ---------------------------------- |
| `pnpm dev`   | Starts the development server      |
| `pnpm build` | Builds for production              |
| `pnpm start` | Serves the production build        |
| `pnpm lint`  | Runs ESLint with the Next.js rules |
| `pnpm test`  | Runs the test suite once           |

## Tests and CI

```bash
pnpm test
```

The eight tests cover the behaviour most likely to break:

- **Pagination:** Previous is disabled on the first page, Next on the last, and each button asks for the neighbouring page.
- **Characters list:** results render with links to their detail pages, Next loads the following page, and a failed request shows the error state.
- **Character detail:** details and episodes render from the query result, and a failed request shows the error state.

[GitHub Actions](.github/workflows/ci.yml) runs lint, the tests and a production build on every push to `main` and on every pull request.

## What's next

- Put the page number in the URL, so lists survive a refresh and can be shared.
- Add search and filters. The API already supports filtering characters by name, status and species.
- Generate the types from the schema with GraphQL Code Generator.
- Extend the tests to the episode and location pages.
- Link the episodes on a character page to their episode page.
- Move data fetching to server components, so content is in the first HTML response. `@apollo/experimental-nextjs-app-support` is installed for this but not used yet.

## Credits

Data and images come from [The Rick and Morty API](https://rickandmortyapi.com). This is an unofficial fan project and is not affiliated with the show.
