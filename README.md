# Coy — Double Opt-In Swipe Matching

A production-quality, mobile-first swipe-based matching app built as a take-home assignment. Features a **Discover** tab with drag-gesture card swiping and a strict privacy guarantee: you never learn who liked you unless it's mutual.

---

## Quick Start

```bash
# 1. Install all dependencies (root + server + client)
npm run install:all

# 2. Start both servers concurrently
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

The SQLite database (`server/coy.db`) is auto-created and seeded with 32 profiles on first run. It persists across restarts.

### Run Tests

```bash
npm test
```

Runs 8 Vitest + Supertest tests against an isolated in-memory SQLite database.

---

## Project Structure

```
coy/
├── package.json          # Root — concurrently dev script
├── client/               # React 18 + Vite + TypeScript + Tailwind + Framer Motion
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       ├── types/
│       ├── hooks/api.ts
│       ├── pages/
│       │   ├── DiscoverPage.tsx
│       │   └── HomePage.tsx
│       └── components/
│           ├── SwipeCard.tsx
│           ├── MatchModal.tsx
│           └── MatchesList.tsx
└── server/               # Express + TypeScript + better-sqlite3
    └── src/
        ├── app.ts
        ├── index.ts
        ├── seed.ts
        ├── db/index.ts
        ├── routes/index.ts
        └── services/swipe.ts
    └── tests/
        └── api.test.ts
```

---

## API Documentation

### `GET /feed`

Returns all profiles the current user has **not yet swiped on**, ordered by ID.

**Response** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Aisha Johnson",
    "age": 22,
    "photoUrl": "https://i.pravatar.cc/600?img=1",
    "bio": "Pre-med at Howard, obsessed with hiking and jazz vinyl.",
    "location": "Washington D.C.",
    "interests": ["hiking", "jazz", "medicine", "cooking", "photography"]
  }
]
```

> `has_liked_current_user` is **never** included in this response.

---

### `POST /swipe`

Records a swipe action. Returns whether it resulted in a mutual match.

**Request body**
```json
{ "profileId": 1, "action": "like" }
```

| Field | Type | Values |
|---|---|---|
| `profileId` | integer | valid profile ID |
| `action` | string | `"like"` or `"pass"` |

**Response** `200 OK` — no match
```json
{ "success": true, "matched": false }
```

**Response** `200 OK` — mutual match
```json
{
  "success": true,
  "matched": true,
  "match": { "id": 1, "name": "Aisha Johnson", ... }
}
```

**Error responses**
| Status | Reason |
|---|---|
| `400` | Missing/invalid `profileId` or `action` |
| `404` | Profile does not exist |
| `409` | Profile already swiped |

---

### `GET /matches`

Returns all mutual matches sorted by most recent first.

**Response** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Aisha Johnson",
    "age": 22,
    "photoUrl": "...",
    "bio": "...",
    "location": "Washington D.C.",
    "interests": ["hiking", "jazz"],
    "matchedAt": "2024-03-15T10:30:00"
  }
]
```

---

## Privacy & Architecture Decisions

### The Core Guarantee

Coy's promise is **double opt-in**: you never know someone liked you unless you also like them back.

### How It's Enforced

1. **`has_liked_current_user` lives only in SQLite.** It is stored in the `profiles` table on the server and is never read by any client-facing code path.

2. **`GET /feed` strictly projects public fields.** The `toPublic()` function in `server/src/db/index.ts` is the single source of truth for what a profile response looks like. It explicitly constructs `{ id, name, age, photoUrl, bio, location, interests }` — `has_liked_current_user` is structurally absent, not just filtered.

3. **`POST /swipe` reveals nothing on `"pass"`.** Even if a profile has `has_liked_current_user = 1`, swiping `"pass"` returns `{ matched: false }` with no additional signal. The mutual-like check only runs when `action === "like"`.

4. **No client-side inference is possible.** Because the feed is ordered by ID and `has_liked_current_user` is never transmitted, a client inspecting DevTools Network responses cannot determine which profiles have already liked them.

5. **Transactions prevent partial state.** The swipe + match insert happen inside a single SQLite transaction, so there's no window where a swipe is recorded without its corresponding match (or vice versa).

---

## Part A: Product Feedback

### Feature Suggestion 1

> *(Add your first feature suggestion here)*

**Rationale:** *(Explain why this feature would improve the product experience)*

---

### Feature Suggestion 2

> *(Add your second feature suggestion here)*

**Rationale:** *(Explain why this feature would improve the product experience)*
