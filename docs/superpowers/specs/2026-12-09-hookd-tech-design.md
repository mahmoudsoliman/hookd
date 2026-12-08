# Hook'd — High-Level Technical Design (Red Sea launch)

Dec 9, 2026 · Mahmoud Soliman · Status: Approved for planning

Sources: [spec.md](../../spec.md) (Dec 3, 2026), [one-pager.md](../../one-pager.md). Live companion page with the rendered diagram and cost tables: https://claude.ai/artifact/K4GiCbTL427PLTrrwLtz7z

Calls marked **(builder's call, proposed)** were settled while writing this doc, not discussed. They can be changed without touching the rest of the design.

---

## 1. Intent

Hook'd lets Egyptian guests request a whole Red Sea boat (Hurghada, El Gouna) at a fixed, all-in EGP price. The guest pays a deposit online with no account. The owner accepts, and then collects the balance on the day. This document describes how to build the launch version in the spec (all P0s).

**Who builds and runs it:** the founder, alone and part-time. Every choice favors **robust but simple**: few moving parts, managed services, and correctness over throughput.

## 2. Goals, non-goals, anti-goals

**Goals**
- Deliver every P0 in the spec (with the changes listed in §3).
- A boat never has two overlapping confirmed bookings. A paid request is never lost. A refund or hold release always completes, or is visible to ops.
- Arabic (RTL) and English on every guest and owner screen and message.
- Clean module boundaries, so a module can be split out later without a rewrite.
- Predictable, low monthly cost (§13).

**Non-goals (launch)**
- Microservices, Kubernetes, multi-region.
- Wallet / InstaPay payments (cards only at launch).
- WhatsApp messaging.
- Owner self-service, shared trips, split payment. The model must keep these possible (spec P2).

**Anti-goals: failures even if everything "works"**
- An owner confirms a booking that Hook'd never collected money for.
- A guest's money is held or charged with no visible path to getting it back.
- Infrastructure the founder can't operate alone at 2am during Eid.

## 3. Changes from the spec (decided in this design)

| Spec says | This design | Why |
|---|---|---|
| WhatsApp Business API, SMS fallback | **SMS + email only. No WhatsApp.** | Cost and simplicity. Provider picked on price. |
| Guest email optional (open question 9) | **Email required at checkout** | SMS is limited to 2 per booking; everything else goes by email. Saves ~$1,200/month at 100k visits/day. |
| Confirmation by WhatsApp/SMS + email | **Short SMS with a link + full confirmation email** | Arabic SMS fits 70 characters per segment, so one segment per SMS. |
| Post-trip check by message | **By email** (link to a form) | Same reason. |
| Deposit "paid" before owner accepts | **Deposit held (card authorization), collected on accept** | No refund fees when owners decline or time out; money released quickly. |
| Payment provider supports cards and wallets | **Cards only at launch** | Egyptian wallets can't hold money; added later inside Payments only. |

## 4. Constraints

- AWS hosting, region **eu-central-1 (Frankfurt)**.
- Card data never touches Hook'd (hosted checkout).
- The owner sees the guest's phone number only after accepting.
- Launch load is tiny (about 20 boats, about 100 bookings a season), but the design is costed at 10k and 100k visits/day.
- **Legal check needed:** Egypt's Personal Data Protection Law (151 of 2020) restricts moving personal data abroad. Confirm that storing guest names, phones and emails in Frankfurt is allowed, or what licence it needs.

## 5. Approaches considered

| Decision | Options considered | Chosen | Why |
|---|---|---|---|
| Architecture style | Microservices · **Modular monolith** | Modular monolith | Solo, part-time operator. One codebase and one deployable backend, with module boundaries enforced. |
| Frontend | Pages rendered by the backend · **Separate frontend app calling a REST API** | Separate app | Clear API contract that a mobile app could reuse later. |
| Deposit timing | Charge, then refund on decline · **Hold, then collect on accept** | Hold / collect | No refund fees on declines; fast release. Hold validity (5–7 days) far exceeds the 12h reply window. |
| Payment methods | Cards + wallets (two flows) · **Cards only** | Cards only | One flow for launch. |
| Retries | Timers for retries · **Queue with retry config + DLQ** | Queue + DLQ | Only two real timers are needed; everything else is a retried job. |
| Backend compute | Lambda + Neon (near-free) · **ECS Fargate + ALB + RDS** | Fargate + RDS | Rejected the free-tier variant: no cold starts, everything on AWS, a conventional setup. |
| Frontend hosting | Fargate service + CloudFront · Cloudflare · **Amplify Hosting** | Amplify | Costs the same at launch traffic and leaves nothing to run. CloudFront is used only for photos. |
| Messaging | WhatsApp + SMS · **SMS + email** | SMS + email | Cost and simplicity (§3). |

## 6. Requirements (technical restatement of spec P0)

**Functional**
1. **Gated search**: city + date + group size are required. Show trips whose boat capacity ≥ group size and whose boat has no *confirmed* booking overlapping the trip's time window that day. When nothing matches, suggest the nearest dates that do have boats (±7 days, **builder's call, proposed**).
2. **Trip detail** with the all-in price statement, inclusions, rules, cancellation policy and verification status. A request without date and group size gets HTTP 400, and the frontend asks for both.
3. **Request to book**: trip, date, departure time, group size, plus name, Egyptian mobile and email (all required). The guest accepts the policy, then a hosted card checkout places a hold. Only trips ≥ 24h away can be requested (configurable).
4. **Owner accepts or declines** through a signed no-login link. Accept collects the hold and auto-declines competing requests. Decline or timeout releases the hold.
5. **Confirmation** to guest and owner (SMS + email), in the booking's language.
6. **Standard cancellation policy**: guest cancels ≥ 72h before → full refund. < 72h or no-show → deposit forfeited (owner share + Hook'd fee). Owner cancel or weather closure → full refund. All thresholds are configurable.
7. **Owner bookings page** from the owner's link.
8. **Post-trip check** by email. A "yes" on extra charges opens a case for ops.
9. **Ops admin**: listings (AR/EN), photos, verification, bookings and refunds, no-show and dispute marking, weather closures, payouts, cases, dead letters.
10. **Bilingual** AR (RTL) / EN everywhere, following the browser language, with a switch.

**Non-functional**: no double confirmation (enforced by the database), webhooks processed once, idempotent state-changing requests, mobile-first, privacy of guest contact details, alarms on failures.

**Keep possible later (spec P2)**: payment records separate from bookings (split payment), trips not hard-coded to "whole boat" (seats), every amount stored with its currency, city as data, one listing model for admin and future owner self-service.

## 7. Components

### 7.1 Deployables

| Deployable | Tech | Runs on |
|---|---|---|
| **Frontend** (guest site, owner pages, ops admin under `/admin`) | Next.js + next-intl, Tailwind with logical properties for RTL | AWS Amplify Hosting |
| **Backend API** | Node.js + TypeScript, NestJS | ECS Fargate service `api`, behind an ALB at `api.<domain>` |
| **Backend worker** | Same codebase and image as the API, different start command | ECS Fargate service `worker` (Spot) |

### 7.2 Backend modules

Each module owns its tables (one Postgres schema per module) and exposes a small TypeScript interface. Other modules never read its tables directly. Boundaries are enforced with NestJS module exports and a lint rule (dependency-cruiser) in CI.

| Module | Owns | Responsibilities |
|---|---|---|
| **Catalog** | owners, boats, trips, departure times, photos, AR/EN text, cities, verification records | Listing model. Generates photo variants on upload. |
| **Search** | no tables (read-only queries) | Gated search, capacity + overlap filter, nearest dates, 60s in-memory result cache |
| **Booking** | bookings, state history, cancellation policy config | State machine, overlap guarantee, cutoffs, auto-decline of competitors, weather closures |
| **Payments** | payment records, provider webhook log | Provider adapter: `authorize`, `capture`, `void`, `refund`. Idempotent webhook handling. |
| **Ledger** | fee / owner-share entries, payouts | Splits each collected deposit. Payout list for ops (manual payouts at launch). |
| **Notifications** | message log, AR/EN templates, delivery status | SMS (gateway adapter) + email (SES). Delivery failures visible to ops. |
| **Access** | link tokens | Signed owner and guest links. (Ops users live in Cognito, §7.4.) |
| **Feedback** | post-trip answers, cases | Post-trip form, extra-charge cases, all-in metric |

### 7.3 How modules talk

- **Commands** are direct in-process calls, so state that must change together changes in **one database transaction**.
- **Side effects** (messages, ledger entries, holds to release, refunds, timers) are written as events to an **outbox table in the same transaction**. The worker relays outbox rows to SQS and consumes them. If the process crashes right after a commit, nothing is lost.
- **Retries**: SQS redrive policy with backoff (visibility timeout). After the maximum receives (5, **builder's call, proposed**), the message goes to a **DLQ**. Ops sees dead letters in the admin and can retry them.
- **Timers** (only two): the **owner reply window** and the **trip end**. Both are EventBridge Scheduler one-time schedules targeting SQS, named by booking id, and deleted when no longer needed. Handlers re-check booking state before acting, so a late or duplicate fire does nothing.
- The 24h request cutoff and the 72h cancellation cutoff are **rule checks** at request and cancel time, not timers.
- **Unpaid `pending_payment` bookings** expire after 30 minutes. A recurring EventBridge schedule (every 15 minutes) marks them expired. They block nothing in the meantime, since only confirmed bookings block a slot. **(builder's call, proposed)**

### 7.4 Access and identity **(builder's calls, proposed)**

- **Ops admin**: Amazon Cognito user pool with mandatory TOTP MFA. The API verifies Cognito JWTs on `/admin/*`.
- **Owner request links**: random 256-bit tokens, stored hashed, scoped to one owner and one booking. Decision actions are single-use, and the token expires when the decision is made or the window closes.
- **Owner bookings link**: a per-owner long-lived token, stored hashed and revocable by ops.
- **Guest links** (status, cancel, post-trip): per-booking tokens, stored hashed. The cancel link stops working once the booking leaves a cancellable state.

## 8. Data rules

- **Money**: integer minor units plus a currency code (`amount_minor`, `currency = 'EGP'`).
- **Time**: stored in UTC. Business rules (cutoffs, "that day") are evaluated in `Africa/Cairo`.
- **Bilingual content**: each text field is stored with `ar` and `en` values. The booking stores the guest's language for messages.
- **Overlap guarantee**: a Postgres exclusion constraint (`btree_gist`) on `(boat_id, tstzrange(start, end))` where `status = 'confirmed'`. The database rejects a double booking whatever the code does.
- **Inventory**: bookings reference a trip and a time window, and carry `party_size`. Nothing assumes "one booking = whole boat" outside the overlap rule, so seat-based trips can come later.
- **Payments**: one or more payment records per booking (split payment later).

## 9. Booking states

```
pending_payment ──hold ok──▶ requested ──owner accepts (capture ok)──▶ confirmed ──▶ completed | no_show | disputed
      │                          │                                         │
  (expires 30m)        declined | expired                cancelled_by_guest | cancelled_by_owner | cancelled_weather
                       (hold released)                   (refund per policy)
```

**Owner reply window**: `min(12h, time until departure − 12h)`. Requests are only possible ≥ 24h ahead, so the window is always ≥ 12h before departure. **(builder's call, proposed; spec open question 4.)**

## 10. APIs

REST + JSON under `/api/v1` at `api.<domain>`. Conventions:
- **Money**: amounts as `{amount_minor, currency}`.
- **Language**: `Accept-Language: ar|en`.
- **Idempotency**: an `Idempotency-Key` header on every POST that moves money or changes state. Keys are stored for 24h with the stored response.
- **Errors**: `{code, message}` with a localized message.

**Guest (public)**

| Endpoint | Purpose |
|---|---|
| `GET /cities` | Launch cities |
| `GET /search?city&date&group_size` | Available trips, or `nearest_dates` |
| `GET /trips/{id}?date&group_size` | Trip detail (400 without date + group size) |
| `POST /bookings` | Create `pending_payment`, return the provider checkout URL |
| `GET /bookings/{ref}?token` | Status page |
| `GET /bookings/{ref}/cancellation-quote?token` · `POST /bookings/{ref}/cancel?token` | Refund preview and cancel |
| `GET /post-trip/{token}` · `POST /post-trip/{token}` | Post-trip form and answers |

**Owner (signed link)**

| Endpoint | Purpose |
|---|---|
| `GET /owner/requests/{id}?token` | Request detail (no guest phone before accept) |
| `POST /owner/requests/{id}/accept` · `/decline` | Decision |
| `GET /owner/bookings?token` | Upcoming confirmed bookings + pending requests |

**Webhooks**

| Endpoint | Purpose |
|---|---|
| `POST /webhooks/payments/{provider}` | Authorized / captured / voided / refunded. Signature verified, deduplicated by provider event id. |
| `POST /webhooks/sms/{provider}` | Delivery reports. A failure is logged and shown to ops; email is always sent as well. |

**Ops admin (Cognito JWT + MFA)**: CRUD for `/admin/owners`, `/admin/boats`, `/admin/trips`; `POST /admin/boats/{id}/photos` (pre-signed upload URL); `POST /admin/boats/{id}/verification`; `GET /admin/bookings?status&city&date`; `GET /admin/bookings/{id}`; `POST /admin/bookings/{id}/refunds {amount}`, `/no-show`, `/dispute`, `/owner-cancel`; `POST /admin/weather-closures {city, date}` (cancels and refunds every confirmed booking in that port that day); `GET /admin/payouts`, `POST /admin/payouts/{id}/mark-paid`; `GET /admin/cases`, `PATCH /admin/cases/{id}`; `GET /admin/dead-letters`, `POST /admin/dead-letters/{id}/retry`.

### Deposit flow

1. **Checkout** authorizes (holds) the deposit. The provider's "authorized" webhook moves the booking `pending_payment → requested`, which writes outbox events for an SMS to the owner and a reply-window timer. A hold that arrives after expiry still becomes `requested` if the trip is still ≥ 24h away; otherwise it is voided.
2. **Accept**: Payments **captures synchronously** (idempotent).
   - If the capture succeeds, one transaction does three things: `confirmed`, competing `requested` bookings → `declined`, and outbox events.
   - If it fails, the booking stays `requested`, the owner sees an error, and ops is alerted.
3. **Decline, timeout or competitor auto-decline**: the hold is **voided** through the queue.
4. **Cancellation after confirmation** (guest ≥ 72h, owner, weather): a **refund** through the queue. Guest < 72h and no-show: the deposit is forfeited, and Ledger records the owner share as earned.
5. **Ledger**: on capture, a fee entry and an owner-share entry. When the owner share becomes *payable* depends on spec open question 1, which is still blocking. The ledger stores entries with a status so either answer fits.

The provider must support card **authorize / capture / void / refund** by API. Confirm this with Paymob or Kashier.

## 11. Architecture

```mermaid
flowchart TB
  U[Guests · Owners · Ops<br/>phone browsers, AR/EN]
  AMP[Amplify Hosting<br/>Next.js frontend + built-in CDN]
  CF[CloudFront<br/>photos only]
  ALB[ALB · api.domain]
  subgraph MONO[Backend monolith - one image]
    API[API service<br/>Catalog · Search · Booking · Payments<br/>Ledger · Notifications · Access · Feedback]
    WK[Worker service<br/>outbox relay · queue consumers · timer handlers]
  end
  PG[(RDS Postgres<br/>schema per module + outbox)]
  Q[SQS + DLQ]
  SCH[EventBridge Scheduler<br/>reply window · trip end · expiry sweep]
  S3[(S3 private bucket<br/>photos + originals)]
  COG[Cognito<br/>ops login + MFA]
  EXT[Payment provider · SMS gateway · SES email]

  U -->|pages| AMP
  U -->|API calls| ALB --> API
  U -->|images| CF --> S3
  API --> PG
  WK --> PG
  API -->|outbox| PG
  WK <--> Q
  API --> SCH
  SCH --> Q
  WK --> S3
  API --> COG
  WK --> EXT
  EXT -->|webhooks| ALB
```

**Key flows**
- **Book**: `POST /bookings` → provider page → hold webhook → `requested` → SMS to owner + reply timer.
- **Accept**: owner link → capture → one transaction (confirm, decline competitors, outbox) → worker voids competitors, sends SMS + emails, writes ledger entries, schedules the trip-end timer.
- **Timeout**: reply timer → `expired` → void → email to the guest suggesting other boats.
- **Trip end**: timer → `completed` (unless disputed) → post-trip email.
- **Failure**: job retries with backoff → DLQ → ops "dead letters" → retry.

## 12. Technologies and tools

| Layer | Choice |
|---|---|
| Backend | Node.js + TypeScript, NestJS |
| Database access | Drizzle ORM + SQL migrations |
| Database | RDS Postgres, db.t4g.small. Single-AZ off-season, Multi-AZ for Eid and summer at 10k/day; Multi-AZ year-round at 100k/day. Automated backups with point-in-time restore. |
| Frontend | Next.js + next-intl, Tailwind (logical properties), on Amplify Hosting |
| Compute | ECS Fargate (ARM/Graviton): `api` (on-demand + Spot burst), `worker` (Spot), in public subnets with tight security groups (no NAT gateway) |
| Queue / timers | SQS + DLQ; EventBridge Scheduler |
| Photos | S3 (private) + CloudFront with origin access control; variants generated by the worker with `sharp` |
| Messaging | SMS through a local Egyptian gateway (registered sender ID, behind an adapter); Amazon SES for email |
| Payments | Paymob or Kashier, card authorize / capture / void / refund |
| Ops auth | Amazon Cognito with TOTP MFA |
| Secrets | Secrets Manager (provider keys), SSM Parameter Store (config) |
| Infrastructure as code | AWS CDK (TypeScript) |
| CI/CD | GitHub Actions with OIDC to AWS. Merge to `main` deploys staging; production deploys after manual approval. |
| Testing | Vitest; Testcontainers (real Postgres, including the exclusion constraint); Playwright for key journeys |
| Monitoring | CloudWatch logs (14-day retention, warnings and errors), metrics and alarms on DLQ depth, failed captures, SMS failures and 5xx; Sentry for errors |
| Environments | Staging and production in separate AWS accounts (AWS Organizations), same CDK code. Staging: smallest sizes, weekday work hours only, payment sandbox, log-only SMS sender, SES sandbox. |

### Photo limits

| Rule | Limit |
|---|---|
| Photos per boat | Minimum 5, maximum 12 |
| Upload | JPEG / PNG / HEIC up to 15 MB. The original is stored privately and never served. |
| Card thumbnail | 480 px wide, WebP/AVIF, ≤ 30 KB |
| Gallery image | 1280 px wide, WebP/AVIF, ≤ 100 KB |
| Search results | One thumbnail per card, lazy-loaded |
| Trip page | Cover + 2 images first; the rest load on swipe |
| Caching | Content-hashed names, cached for 1 year |
| Budget | About 1 MB of images per visit. Each extra 100 KB per visit ≈ $33/month at 100k visits/day. |

### Frontend bundle limits

- ≤ 200 KB compressed JavaScript on first load, split per page (search doesn't load admin code).
- 2 font files (Arabic + Latin subsets, woff2).
- Content-hashed static files, cached for 1 year.
- A bundle-size check in CI fails the build when a limit is crossed.

## 13. Scalability and cost

### Scaling path

| When | Action |
|---|---|
| Launch | 1 API + 1 worker task, Amplify, smallest RDS (single-AZ). About $80/month. |
| Before Eid and summer | Turn on RDS Multi-AZ, Fargate autoscaling on CPU and request count, load-test search and checkout |
| More cities and boats | Larger RDS instance, then a read replica for search. Move the search cache to ElastiCache once there are many API tasks. |
| A module outgrows the monolith | Split it along its boundary; Notifications first (it already talks only through the queue) |

### Monthly cost estimate (USD, eu-central-1, on-demand, ±20%)

Assumptions:
- **Visits:** 4 page views and 10 API calls (~10 KB each) per visit; peaks at 10× average.
- **Bytes per visit:** 0.4 MB of app files and 1 MB of photos.
- **Bookings:** 1% of visits become a booking request, with 2 one-segment SMS and about 4 emails each.

| Item | 10k visits/day | 100k visits/day |
|---|---|---|
| Fargate API (2 × 0.5 vCPU / 2–6 × 1 vCPU; Savings Plan, Spot burst) | $29 | $62 |
| Fargate worker (Spot) | $3 | $10 |
| Amplify Hosting (120 GB / 1.2 TB at $0.15/GB, SSR, builds) | $27 | $252 |
| ALB | $21 | $24 |
| Public IPv4 (5 / ~7) | $18 | $26 |
| RDS Postgres (seasonal Multi-AZ / Multi-AZ reserved) | $38 | $50 |
| CloudFront photos (free tier / Business flat-rate plan) | $0 | $200 |
| API data transfer out | $0 | $18 |
| S3, CloudWatch, Secrets, Route 53, ECR, SES | $9 | $32 |
| Sentry (free / Team) | $0 | $26 |
| **Production** | **≈ $145** | **≈ $700** |
| Staging (work hours only) | $50 | $50 |
| SMS (~$0.01/segment, local gateway) | $60 | $600 |
| **All-in** | **≈ $255** | **≈ $1,350** |
| Without the CloudFront flat-rate plan | ≈ $255 | ≈ $1,425 |

Payment provider fees (a percentage of deposits), the domain and new-account credits are not included. Verify before budgeting:
- the current allowances of the CloudFront flat-rate plan
- SMS gateway quotes per segment
- AWS prices in the Pricing Calculator

## 14. Open items

**Blocking, from the spec (unchanged):**
1. Deposit size and the split between the Hook'd fee and the owner share, and when the owner share becomes payable.
2. Payment provider choice, which must support card authorize / capture / void / refund.
3. Legal setup for holding guest money.

**Raised by this design:**
4. Legal check on data residency (Frankfurt) under Egypt's Personal Data Protection Law.
5. SMS gateway selection and sender ID registration.
6. Verify the CloudFront flat-rate plan's allowances.

## 15. Left to the builder

- Table-level schema within each module, following the data rules in §8.
- Exact AR/EN message and email copy (one-segment SMS: short text + link).
- Admin screen layouts.
- Autoscaling thresholds and alarm thresholds.
- Configuration values not fixed above: deposit %, cutoffs, reply-window cap, maximum retries.
