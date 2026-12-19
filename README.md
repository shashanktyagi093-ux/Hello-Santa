<div align="center">

<img src="public/sleigh.webp" width="225" alt="Santa waving from a sleigh pulled by two reindeer">

# Hello Santa

**Two strangers, five gifts, one Secret Santa match.**

[Play Hello Santa](https://hello-santa-snowfall.wakingdream256.chatgpt.site/) · [Workflow](#the-five-gifts) · [Matching](#how-the-draw-works) · [Chat](#two-way-chat) · [Run locally](#run-locally)

</div>

Hello Santa pairs people from one shared pool. Choose your interests and free time, meet a mystery partner, and answer five Christmas questions separately. Once both sets of answers arrive, Santa gives you a recommendation and you can open a private conversation.

> **Trying it alone?** Open the site in two separate browser profiles or on two devices. Two tabs in the same profile share a session. With only one participant, the draw waits for someone else to join.

## The five gifts

```mermaid
flowchart TD
    A["Gift 1 · Choose hobbies"] --> B["Gift 2 · Gender, course and free time"]
    B --> C["Join the shared draw"]
    C --> D{"Another participant available?"}
    D -->|No| E["Wait or copy the invite link"]
    E -->|Check again| D
    D -->|Yes| F["Gift 3 · Meet your mystery partner"]
    F --> G["Answer five questions"]
    G --> H{"Both players finished?"}
    H -->|No| I["Keep answers hidden and wait"]
    I -->|Check again| H
    H -->|Yes| J["Gift 4 · Read Santa's recommendation"]
    J --> K["Gift 5 · Open private chat"]
```

| Gift | What you do | What your partner sees |
| --- | --- | --- |
| 1 · Interests | Pick hobbies or enter your own, up to 15 total | Your interests after pairing |
| 2 · Preferences | Select gender and at least one time slot in IST. Course is optional | Your gender selection, including “Prefer not to say” |
| 3 · Game | Choose between two options for each of five questions | No individual answers |
| 4 · Result | See how often you agreed and read Santa’s suggestion | The same result |
| 5 · Chat | Send messages or leave the match | Messages you send |

## How the draw works

The draw runs when a waiting browser checks for a match. Each candidate gets a preference score plus a random bonus. This gives people with common interests better odds while keeping the result unpredictable.

```mermaid
flowchart TD
    A["Waiting player checks in"] --> B["Sample up to 80 other unpaired players active in the last 45 seconds"]
    B --> C{"Any candidates?"}
    C -->|No| D["Stay in search"]
    C -->|Yes| E["Calculate preference points for each candidate"]
    E --> F["Add a random bonus from 0 to under 35"]
    F --> G["Select the highest total"]
    G --> H{"Both players still unpaired?"}
    H -->|Yes| I["Assign the same pair ID to both players"]
    H -->|No| J["Read the latest pairing state"]
    J --> K{"Already paired?"}
    K -->|No| D
    K -->|Yes| L["Show the match"]
    I --> L
```

Gender is a display choice. It does not influence ranking. The server compares interests without regard to case and counts each shared interest once. A matching course earns points only when both course entries are nonempty and match after trimming and lowercasing.

### Where the points come from

| Input | Rule | Maximum |
| --- | --- | ---: |
| Shared interests | 10 points each, up to 3 | 30 |
| Overlapping free times | 8 points each, up to 2 | 16 |
| Same course | 4 points once | 4 |
| **Preference subtotal** | **Used in both calculations** | **50** |
| Matching game answers | 10 points each, up to 5 | 50 |
| **Final score** | **Preferences plus game answers** | **100** |

```mermaid
pie showData
    title Maximum contribution to the final score
    "Game answers" : 50
    "Shared interests" : 30
    "Shared free time" : 16
    "Same course" : 4
```

The chart shows the scoring rules, not participant statistics. The random bonus affects the draw only. It drops out before Santa calculates the final recommendation.

### Worked example

Two players share singing and photography, are both free in the evening, study different subjects and agree on four questions.

```text
Shared hobbies    2 × 10   ██████████             20
Shared time       1 ×  8   ████                    8
Same course       0 ×  4                           0
Game answers      4 × 10   ████████████████████   40
                          ──────────────────────────
Total                                             68 / 100
```

```mermaid
flowchart LR
    A["Final score"] --> B{"60 or more?"}
    B -->|Yes| C["A merry match!"]
    B -->|No| D{"35 or more?"}
    D -->|Yes| E["Worth a chat!"]
    D -->|No| F["A surprise pairing"]
    C --> G["Chat available"]
    E --> G
    F --> G
```

At **68 points**, both players see **A merry match!** The recommendation is a conversation starter. Every pairing can open chat once both players finish the game.

## Two-way chat

The browser checks for updates about every four seconds during matching and every 2.3 seconds in an open, visible chat. Either person can send the first message after opening chat. The other person can read it when they open theirs.

```mermaid
sequenceDiagram
    participant A as Player A
    participant S as Santa API
    participant DB as Cloudflare D1
    participant B as Player B
    A->>S: Submit five answers
    S->>DB: Save A's first submission
    S-->>A: Waiting for partner
    B->>S: Submit five answers
    S->>DB: Save B's answers and read the pair
    S-->>B: Recommendation and agreement count
    A->>S: Check for updates
    S-->>A: Same recommendation
    A->>S: Open chat and send a greeting
    S->>DB: Store message for this pair
    B->>S: Open chat
    S-->>B: Show A's greeting
    B->>S: Send a reply
    S->>DB: Store the reply
    A->>S: Check for messages
    S-->>A: Show B's reply
```

- Each message can contain up to **500 characters**. The server enforces a **600 ms** gap between sends by the same player in a pair.
- Chat displays the latest **100 messages** in chronological order. Older messages can still exist in storage.
- The partner-ready flag means the other person opened chat. It does not establish that they are currently online.

## Architecture

```mermaid
flowchart TB
    subgraph Client["Browser"]
        UI["React and TypeScript"]
        FX["Three.js sleigh and CSS gift animations"]
        KEY["Local storage session key"]
        UI --> FX
        UI --> KEY
    end
    subgraph Server["Cloudflare Worker"]
        API["POST /api"]
        VALID["Session lookup and input validation"]
        MATCH["Pairing and scoring"]
        CHAT["Pair-scoped messages"]
        API --> VALID
        VALID --> MATCH
        VALID --> CHAT
    end
    UI -->|JSON| API
    MATCH --> DB[("Cloudflare D1")]
    CHAT --> DB
```

[Vinext and Vite](vite.config.ts) build the React application and Worker. [Ride.tsx](app/Ride.tsx) animates the sleigh, Santa’s arm and the reindeer. The painted sleigh takes over when WebGL is unavailable or reduced motion is enabled. [The stylesheet](app/globals.css) controls the snow, gift lid and transitions.

### Database relationships

```mermaid
erDiagram
    PLAYERS ||--o{ MESSAGES : sends
    PLAYERS {
        text id PK
        text room
        text gender
        text interests
        text course
        text slots
        integer active
        text pair
        text answers
        integer ready
    }
    MESSAGES {
        integer id PK
        text pair
        text sender
        text body
        integer sent
    }
```

Two matched player rows share a `pair` value. Each message carries that same value and the sender’s player ID. The relationship is enforced by the application. There is no separate pairs table or declared foreign key. See [schema](db/schema.ts) and [migration](drizzle/0000_silly_violations.sql).

### Session and privacy boundaries

- The browser stores a random UUID under `helloSantaKey`. The server derives a player ID from its SHA-256 digest. Treat the original key as private.
- Only gender and interests appear in the partner profile. The API also sends the pair’s score and agreement count after the quiz. Keep personal details out of custom hobbies and messages.
- The server stores preferences, answers and chat text. Chat is restricted to the pair in the app and is not end-to-end encrypted.
- **Leave match** removes both player records and their messages. Closing a tab does not delete them. The 45-second activity window controls eligibility for new matches, not data retention.

### API guide

All actions use `POST /api` with a JSON body containing `key` and `action`. The [route handler](app/api/route.ts) determines the caller’s pair from the session.

| Action | Additional fields | Effect |
| --- | --- | --- |
| `join` | `gender`, `interests`, `course`, `slots` | Join the pool. Send an empty string for an omitted course. |
| `resume` / `poll` | None | Recover the current stage or attempt a draw while waiting |
| `answer` | `answers` | Store the first five-element array of zeroes and ones |
| `chat` | None | Open chat after both submissions |
| `send` | `text` | Send a message from an open chat |
| `leave` | None | Cancel a search or end the pairing for both participants |

## Project tree

```text
Hello-Santa/
├── app/
│   ├── page.tsx             Five gifts, game, polling and chat
│   ├── Ride.tsx             3D sleigh and reindeer
│   ├── shared.ts            Quiz questions and profile options
│   ├── globals.css          Snowfall, gift animation and responsive layouts
│   ├── layout.tsx           Page title and metadata
│   └── api/
│       └── route.ts         Matching, validation, scoring and messages
├── db/
│   ├── schema.ts            Drizzle table definitions and indexes
│   └── index.ts             D1 database helper
├── drizzle/                 SQL migrations and snapshots
├── public/                  Village, sleigh, fonts and favicon
├── worker/index.ts          Production request handler
├── scripts/                 Build, preview and runtime helpers
├── .openai/hosting.json     Hosting configuration and DB binding
├── vite.config.ts           Build configuration
└── package.json             Dependencies and scripts
```

## Run locally

Use Node.js **22.13.0 or newer**, npm and Git. The following commands build the Worker configuration and initialize an empty local D1 database.

```sh
git clone https://github.com/shashanktyagi093-ux/Hello-Santa.git
cd Hello-Santa
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_silly_violations.sql
npm run dev
```

Open the local address printed by the server. Apply the initial SQL file once per fresh database. Local development and the built preview share `.wrangler/state`. Hosted data stays separate.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development with hot reload |
| `npx tsc --noEmit` | Check TypeScript |
| `npm run db:generate` | Generate a migration after editing the schema |
| `npm run build` | Build the client and Worker |
| `npm start` | Preview the built Worker locally |

## Test the complete flow

Use two independent browser profiles against the same local server.

1. Join from profile A. Confirm it waits and offers an invite link.
2. Join from B with one shared hobby. Verify that neither side sees the other’s course or schedule.
3. Finish the quiz in A first. Check that A waits until B finishes.
4. Compare the two recommendations. Open chat and exchange messages in both directions.
5. Refresh one profile to check session recovery. Leave the match in the other and confirm the conversation closes on the next update.

[Back to the live site](https://hello-santa-snowfall.wakingdream256.chatgpt.site/)
