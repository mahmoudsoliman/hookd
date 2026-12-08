# Hook'd — Product Spec: Launch (Red Sea, first season)

Dec 3, 2026 · Mahmoud Soliman · Status: Draft

Sources: [one-pager](one-pager.md) (Dec 3) and the PRD (Nov 25, removed; see git history), which this spec replaces.

## Summary

Hook'd lets Egyptian guests request a whole Red Sea boat in Hurghada or El Gouna for fishing, snorkeling, an island day or a private sunset trip. The price is fixed, all-in and in EGP. The guest pays a deposit online with no account. The owner accepts the request, then collects the balance on the day. The deposit covers Hook'd's fee and protects the owner against no-shows.

### What changed from the PRD

| Topic | PRD (Nov 25) | This spec |
| --- | --- | --- |
| Target user | Any guest | Egyptian guests; foreign tourists come later |
| Language | English, Arabic later | **Arabic and English at launch**, with right-to-left layout |
| Currency | Owner sets it per trip | **EGP only** |
| Deposit | 20% deposit = Hook'd commission | **Deposit = Hook'd fee + owner's share**; the owner keeps their share on a no-show |
| Confirmation | Instant once the deposit is paid | **Owner accepts** within a set window, or the guest gets a full refund |
| Listings | Owner self-service (Milestone 2) | **Loaded by the Hook'd team**; owners use a no-login link |
| Price visibility | Shown on cards | **Nothing is listed until the guest enters a date and group size** |
| Cancellation | Set per trip, refund rules undecided | **One standard Hook'd policy** |
| Verification | Owner attestation + badge from legal review | Owner attestation + **Hook'd Verified badge after an in-person check** (badge only, not required to list) |
| Launch market | Undecided | Hurghada and El Gouna |

## Problem Statement

Egyptians book Red Sea boats through WhatsApp, Facebook groups and personal contacts. They can't judge the boat before they arrive, they get extra charges on the day, and they have no record of what was agreed. Owners lose money when groups who paid nothing up front cancel or don't show up. Nobody serves this customer: FishingBooker covers fishing only and targets foreigners, and GetYourGuide and Viator sell seats on tourist trips, not whole boats priced in EGP.

## Goals

1. **Guests trust a boat they have never seen:** 100 bookings with a paid deposit in the first season.
2. **The all-in price holds:** in at least 95% of completed trips, the guest reports paying nothing beyond the listed price.
3. **Owners see value:** at least 80% of launch owners are still active after 3 months.
4. **Bookings stay on Hook'd:** at least 20% of guests book again through Hook'd instead of going direct on WhatsApp.
5. **Enough supply to book:** 20 boats live in Hurghada and El Gouna.

## Non-Goals

| Out of scope | Why |
| --- | --- |
| Foreign tourists, currencies other than EGP | GetYourGuide and Viator dominate that market; EGP keeps pricing and payments simple |
| Shared trips sold by the seat | A separate product with different rules (minimum group size, cancelled trips) |
| Split payment among friends | The guest who books pays the whole deposit; splitting adds partial-payment states and deadlines |
| Owner self-service (sign-up, editing listings) | With about 20 owners, the Hook'd team can load listings faster and keep quality high |
| Taking the full price online | Only the deposit is paid online; owners already collect cash on the day |
| In-site messaging between guest and owner | The confirmation already holds what was agreed; ops handles issues |
| Public, indexable listing pages | Listings appear only after a date and group size are entered (see the SEO trade-off under Open Questions) |
| Cairo Nile boats, North Coast, Sharm | Next markets once the Red Sea model works |

## Users

| User | Who | What they need at launch |
| --- | --- | --- |
| **Guest** | An Egyptian, usually in Cairo, booking a whole boat for friends, family or coworkers during Eid, school breaks, summer or a long weekend. No account. | Trust the boat, a fixed price, a clear record, a refund if the trip doesn't happen |
| **Boat owner** | A Red Sea boat owner or captain from the founder's network | Real bookings, protection against no-shows, simple accept/decline, a view of upcoming bookings |
| **Hook'd ops** | The founder and team | Load listings, verify boats, handle refunds, disputes and owner payouts |

## User Stories

### Guest
1. As a guest, I want to search by city, date and group size so that I only see boats that can take my group that day.
2. As a guest, I want to see each trip's all-in EGP price and what it includes so that I know nothing will be added on the day.
3. As a guest, I want to see real photos, the boat's details, its rules and whether Hook'd has checked it in person so that I can trust it before I travel.
4. As a guest, I want to send a booking request and pay the deposit without creating an account so that booking takes minutes.
5. As a guest, I want to know quickly whether the owner accepted, and get my full deposit back automatically if they didn't, so that I'm never left waiting or out of pocket.
6. As a guest, I want a confirmation on WhatsApp/SMS with the boat, meeting point, hours, inclusions, balance due and cancellation terms so that I have a record to show if anything goes wrong.
7. As a guest, I want to cancel for free up to the policy cutoff so that a change of plans doesn't cost me.
8. As a guest, I want a full refund if the owner cancels or the port closes for weather so that I never lose money for something outside my control.
9. As a guest, I want to report an extra charge or a problem after the trip so that Hook'd can act on it.
10. As a guest whose search returns no boats, I want to be told so and offered nearby dates so that I don't hit a dead end.

### Boat owner
11. As an owner, I want each booking request sent to me on WhatsApp/SMS with a link to accept or decline so that I can answer from my phone without an account.
12. As an owner, I want my share of the deposit if a group cancels late or doesn't show so that no-shows stop costing me.
13. As an owner, I want one page listing my upcoming bookings so that I stop tracking them in WhatsApp chats.

### Hook'd ops
14. As ops, I want to create boats and trips in Arabic and English so that listings go live without owner effort.
15. As ops, I want to mark a boat Hook'd Verified after an in-person check so that guests can tell checked boats from self-attested ones.
16. As ops, I want to see every booking with its status and payments, and issue refunds, so that I can resolve disputes.
17. As ops, I want a list of owner shares that are due so that I can pay owners correctly.

## Requirements

### P0 — Must have for launch

**P0-1 Search gated by date and group size**
- Results appear only after the guest enters a city (Hurghada or El Gouna), a date and a group size.
- Results include only trips whose boat capacity ≥ group size and with no confirmed booking that overlaps on that date.
- Each result card shows a photo, trip type, boat name, capacity, duration, all-in EGP price and the verified badge where granted.
- No results → a message suggesting the nearest dates that do have boats.
- [ ] No price or listing is reachable without a date and group size (deep links to a trip without them first ask for both).

**P0-2 Trip detail page**
- Shows: real photos, boat details (length, capacity, crew), trip duration and departure times, meeting point, **inclusions list** (fuel, crew, equipment, food/drinks if included), rules (children, music, alcohol, smoking), the cancellation policy, and verification status.
- Unverified boats show "Owner-attested — not yet checked by Hook'd". Verified boats show the badge and the check date.
- [ ] The page states in plain words that the price is all-in and nothing is added on the day.

**P0-3 Request to book and pay deposit**
- The guest picks a trip, date and departure time and confirms the group size, then enters name and Egyptian mobile number (required) and email (optional).
- The guest accepts the cancellation policy and pays the deposit through the payment provider. No account is created.
- Deposit = X% of the trip price (proposed 20%), made up of the **Hook'd fee** and the **owner's protection share** (split to be decided; see Open Questions).
- Given a paid deposit, when the request is created, then the guest sees "Waiting for owner — you'll hear back within N hours" and gets the same message on WhatsApp/SMS.
- [ ] Card data never reaches Hook'd servers.
- [ ] A failed payment creates no request.
- [ ] Requests can only be made for trips at least 24h away (proposed).

**P0-4 Owner accepts or declines**
- The owner gets the request on WhatsApp/SMS with a signed, no-login link showing the date, time, group size, trip and amount they will collect on the day.
- Accept → the booking is confirmed. Any other pending requests for the same boat and overlapping time are declined automatically and refunded.
- Decline, or no answer within the window (proposed 12h, shorter for trips that are soon) → the deposit is refunded in full automatically, and the guest is offered other boats.
- [ ] A boat can never have two confirmed bookings that overlap.
- [ ] The link works only for that owner and that request, and expires after the decision.

**P0-5 Confirmation**
- On acceptance, the guest receives (WhatsApp/SMS, plus email if given), in their language: booking reference, boat, owner/captain contact, meeting point, date and hours, inclusions, deposit paid, **balance due to the owner on the day**, and the cancellation terms.
- The owner receives the same summary.

**P0-6 Standard cancellation policy, enforced by Hook'd**
- Guest cancels ≥ 72h before departure (proposed): full deposit refund.
- Guest cancels < 72h before, or doesn't show: the deposit is forfeited. The owner gets their share and Hook'd keeps its fee.
- Owner cancels, or the port authority closes the sea for weather: full refund to the guest. Owner cancellations are recorded against the owner.
- Guests cancel through a link in their confirmation. No account is needed.
- [ ] The policy is shown before payment, in the confirmation and on the cancellation page.

**P0-7 Owner bookings page**
- The no-login owner link also lists the owner's upcoming confirmed bookings and pending requests.

**P0-8 Post-trip check**
- After the trip, the guest gets a short message: "Did the trip happen?", "Did you pay anything beyond the balance?" (yes → amount + note), and a 1–5 rating.
- A "yes" on extra charges opens a case for ops.
- [ ] Answers feed the 95% all-in metric.

**P0-9 Ops admin**
- Create and edit owners, boats and trips with Arabic and English text, photos, inclusions, rules, capacity, price and departure times.
- Mark a boat verified (who checked it, date, notes).
- View, search and filter bookings by status. Issue full or partial refunds. Mark no-shows and disputes.
- A payout list showing each owner's earned shares and whether they have been paid (payouts are made manually at launch).

**P0-10 Bilingual Arabic/English**
- Every guest and owner screen and message is available in Arabic (right-to-left) and English. The language follows the browser default and can be switched.
- Owner content is written in both languages by ops when the listing is loaded.

### P1 — Fast follow

- **Trip-type filter** (fishing, snorkeling/island, sunset/private day). Not needed while there are only ~20 boats.
- **Public reviews** on trip pages, from completed bookings only, built on the P0-8 rating.
- **Owner availability blocking** from the owner link, to cut down on declined requests.
- **Ready-made trip pages** (half-day fishing, Giftun/Orange Bay day, private sunset) as curated entry points.
- **Rebook shortcut** in the post-trip message, to support the 20% repeat-booking goal.

### P2 — Future, design so they stay possible

- **Split payment**: keep the deposit as its own payment record attached to the booking, so several payers can be added later.
- **Shared trips by the seat**: keep the trip model separate from the booking model; don't hard-code "one booking = whole boat".
- **Owner self-service**: the owner link and admin should use the same listing model.
- **More currencies and foreign tourists**: store amounts with a currency, even though everything is EGP.
- **New markets** (Sharm, Nile, North Coast): city is data, not code.

## Non-functional requirements

- **Mobile first:** the whole guest and owner journey works on a phone browser.
- **Payments:** an Egyptian payment provider supporting cards and wallets, with automated refunds through its API.
- **Reliability:** no lost requests, no double confirmations, and refunds that always complete (retried and visible to ops).
- **Messaging:** a WhatsApp Business API with SMS as the fallback; delivery failures are visible to ops.
- **Privacy:** the owner sees the guest's phone number only after accepting; card data stays with the provider.
- **Hosting:** AWS.

## Success Metrics

**Leading (weekly)**
| Metric | Target | Why |
| --- | --- | --- |
| Searches that return ≥ 1 boat | ≥ 80% | Is supply enough? |
| Trip page → deposit paid | Baseline first, then set | Do the page and checkout convince guests? |
| Owner acceptance rate | ≥ 70% | Is availability reliable? |
| Median time for the owner to respond | ≤ 3h | Do guests get answers fast? |
| Requests ending in an automatic refund (timeout) | ≤ 10% | Owner engagement |

**Lagging (first season)**
| Metric | Target | Why |
| --- | --- | --- |
| Confirmed bookings with a paid deposit | 100 | Real demand |
| Completed trips with no extra charge reported | ≥ 95% | The all-in price holds |
| Guests who book again through Hook'd | ≥ 20% | Bookings stay on Hook'd |
| Owners active after 3 months | ≥ 80% | Owners see value |
| Boats live / share verified | 20 / ≥ 50% proposed | Supply and trust |
| Guest no-show rate | Tracked | Does the deposit protect owners? |

Targets are proposals, to be revisited after the owner interviews.

## Open Questions

**Blocking (answer before building)**
1. **Deposit size and split** between the Hook'd fee and the owner's share. Does the owner's share always go to the owner, or only on a no-show (and otherwise count toward the balance)? — *Founder, owner interviews*
2. **Payment provider** (e.g. Paymob, Kashier, Fawry): card and wallet coverage, refund API, fees, and whether Hook'd can hold deposits and pay out owner shares under Egyptian rules. — *Founder, legal*
3. **Legal setup** for holding guest money and the terms of service (Hook'd as agent vs. merchant of record). — *Legal*

**Non-blocking**
4. Owner response window and cutoffs (12h? 72h?): check them against how owners actually work. — *Owner interviews*
5. Trip price: fixed per boat up to capacity, or does it change with group size? — *Owner interviews*
6. **SEO trade-off:** with search gated by date and group size, Google can't index listings. Is a public page per city with no prices enough? — *Founder*
7. WhatsApp Business API provider and the cost per message. — *Engineering*
8. What is checked in an in-person verification (checklist, evidence kept, how often it's redone)? — *Founder*
9. Should email be required for guests, or is phone-only enough? — *Founder*

## Timeline Considerations

No launch date is set. The natural targets are Egyptian travel peaks: **Eid al-Fitr (~March 2027)**, **Eid al-Adha (~May 2027)** and **summer 2027**.

- **Phase 0, validation:** owner interviews (5–8) and guest interviews (5). These settle open questions 1, 4 and 5. Choose the payment provider in parallel, since it is the longest external dependency.
- **Phase 1, launch:** all P0s, with about 20 boats loaded by ops, in Hurghada and El Gouna.
- **Phase 2, fast follow:** P1s, chosen based on acceptance rate, repeat bookings and review volume.

Dependencies: payment provider onboarding, WhatsApp Business API approval, legal review of the terms, Arabic copy.
