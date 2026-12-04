# Coy — Discover

Standalone swipe-based **Discover** tab built for the Coy SDE Intern Assignment using Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, SQLite (`better-sqlite3`), Zod, and Vitest.

> **Part A — Product Analysis & Feature Suggestions:** See [`PART_A.md`](./PART_A.md)

---

## Quick Start

**Requirements:** Node.js `>=20.9.0 <23.0.0`

```bash
npm install
npm run seed
npm run dev
```

Open **[http://localhost:3000/discover](http://localhost:3000/discover)** (or `/` for the placeholder Home tab).

- `data/coy.db` is created and seeded automatically on the first API request if missing.
- Run `npm run seed` anytime to reset all swipes and matches back to the initial 40-profile deck.

---

## Product & Engineering Highlights

### Double-Blind Privacy & Backend Guarantees
- **Zero Non-Mutual Leakage:** Seeded `incoming_likes` (12 of 40 profiles) live strictly server-side in SQLite and are never joined into feed payloads or shipped to the client. Every profile response passes through an explicit `toPublicProfile` allowlist.
- **Atomic First-Swipe-Wins Idempotency:** `swipe()` runs inside a single synchronous SQLite transaction using `INSERT OR IGNORE`. Duplicate requests or a `like` submitted after a `pass` cannot overwrite the original decision or leak whether the other user liked you.
- **No Stale Reads:** All API routes enforce `Cache-Control: no-store` and persist directly to SQLite (`data/coy.db`), so swipes and matches survive reloads and server restarts.
- **Strict Input Validation:** Request payloads and query parameters are validated with Zod — returning `400` for malformed JSON or invalid fields and `404` for unknown `profileId` values.

### Mobile-First Swipe & Match Experience
- **Card Stack & Gestures:** Drag-to-swipe cards with real-time rotation, spring snap-back, `LIKE` / `NOPE` overlays, action buttons (`Pass` / `Like`), keyboard shortcuts (`ArrowLeft` / `ArrowRight`), next-card image preloading, initials fallback on image error, and `prefers-reduced-motion` support.
- **Optimistic UI with Safe Rollback:** Swipes animate out immediately behind an animation lock (`exitingCard`) while persisting in the background. If `POST /swipe` fails, the card is restored to the top of the stack with a dismissible error toast.
- **Queued Match Celebration & Matches Grid:** Mutual likes queue an `"It's a Match!"` modal that waits for the card exit animation to finish before appearing. The **Matches** view displays a newest-first 2-column portrait grid with an expandable profile detail sheet (`Escape` and backdrop dismiss).
- **Tab State Retention:** `DiscoverProvider` mounts in the root layout so navigating between the blank **Home** tab (`/`) and **Discover** (`/discover`) preserves queue position and matches without refetching.

---

## API Reference

All endpoints are served under `/api/*` and exposed at the top-level paths via `next.config.ts` rewrites, with `Cache-Control: no-store`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/feed` (`/api/feed`) | Returns unswiped profiles ordered by deterministic `feed_order`. Optional `?limit=1..100`. |
| `POST` | `/swipe` (`/api/swipe`) | Records a `like` or `pass` and checks for a mutual match atomically. |
| `GET` | `/matches` (`/api/matches`) | Returns all mutual matches ordered newest-first (`created_at DESC, rowid DESC`). |

### Example Payloads

**`POST /swipe` Request**
```json
{
  "profileId": "p_001",
  "action": "like"
}
```

**`POST /swipe` Response (Mutual Match)**
```json
{
  "matched": true,
  "profile": {
    "id": "p_001",
    "name": "Aarav",
    "age": 23,
    "bio": "...",
    "location": "Bengaluru",
    "interests": ["Coffee", "Running"],
    "photoUrl": "[https://picsum.photos/seed/p_001/600/800](https://picsum.photos/seed/p_001/600/800)"
  }
}
```

**`POST /swipe` Response (Pass or Non-Mutual Like)**
```json
{
  "matched": false
}
```

---

## Tech Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + React 19 | Pages, route handlers, top-level API rewrites |
| Language | TypeScript (strict) | End-to-end type safety across DB, API, and UI |
| Styling & Motion | Tailwind CSS v4 + Framer Motion | Mobile-first `448px` shell, swipe physics, modals |
| Database | SQLite (`better-sqlite3`) | Zero-setup file-backed persistence with transactions |
| Validation | Zod | Runtime validation for request bodies and query params |
| Testing | Vitest | Service-layer unit tests and API route integration tests |

---

## Project Structure

```text
├── PART_A.md                     # Part A: Product analysis & two feature proposals
├── app/
│   ├── layout.tsx                # Mobile shell, DiscoverProvider, bottom TabBar
│   ├── page.tsx                  # Blank Home tab (as specified)
│   ├── discover/page.tsx         # Discover tab (Swipe / Matches toggle & views)
│   └── api/
│       ├── feed/route.ts         # GET /api/feed
│       ├── swipe/route.ts        # POST /api/swipe
│       └── matches/route.ts      # GET /api/matches
├── components/
│   ├── TabBar.tsx                # Bottom navigation (Home / Discover)
│   ├── CardStack.tsx             # 2-card stack + next-image preloader
│   ├── SwipeCard.tsx             # Draggable card, tilt, LIKE/NOPE stamps
│   ├── ActionButtons.tsx         # Pass / Like buttons + ArrowLeft/ArrowRight
│   ├── MatchModal.tsx            # Queued "It's a Match!" celebration modal
│   ├── MatchesView.tsx           # 2-column portrait grid + profile detail sheet
│   ├── DiscoverStates.tsx        # Loading skeleton, empty deck, and error states
│   └── Toast.tsx                 # Error rollback notification banner
├── lib/
│   ├── constants.ts              # Current user & shared constants
│   ├── db.ts                     # SQLite initialization & schema setup
│   ├── seed.ts                   # 40 deterministic profiles & 12 incoming likes
│   ├── schemas.ts                # Zod schemas for feed/swipe validation
│   ├── types.ts                  # Shared PublicProfile, MatchItem, SwipeResult types
│   ├── discover-context.tsx      # Client state, optimistic swipes, match queue
│   └── services/
│       └── discoverService.ts    # Pure DB service layer (feed, swipe, matches)
├── scripts/
│   └── seed.ts                   # CLI reset & deterministic re-seed script
└── tests/
    ├── discoverService.test.ts   # 13 service unit tests (privacy, idempotency, persistence)
    └── api.test.ts               # 2 API route integration tests (status codes, headers)
```

---

## Verification & Scripts

```bash
npm test          # Run 15 Vitest unit + API integration tests
npm run typecheck # Run TypeScript compiler check (tsc --noEmit)
npm run lint      # Run ESLint
npm run build     # Build production bundle
npm run seed      # Reset and deterministically re-seed data/coy.db
```

### Automated Test Coverage (15 Passing Tests)
- Mutual match creation vs. non-mutual likes and passes
- Strict privacy invariants (no `incoming_likes` leakage in `/feed` or `/matches`)
- First-swipe-wins idempotency (duplicate `like`, `like` after `pass`, `pass` after `like`)
- Feed exclusion of swiped profiles and deterministic ordering
- Newest-first match ordering and file-backed SQLite persistence across reconnects
- HTTP `400` / `404` error handling and `Cache-Control: no-store` headers on API routes