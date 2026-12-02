# Hook'd – PRD

Nov 25, 2026 · @Mahmoud Soliman

## Overview

Hook'd is a web marketplace where guests book boat trips and experiences directly from boat owners in Egypt: fishing, snorkeling, island visits, and private or public events on board. Owners list a boat and its trips. Guests search, book without creating an account, and pay a deposit online; the balance goes to the owner directly. Hook'd operates mainly in Egypt, where the founder is from and has connections on the ground.

The first milestone is deliberately narrow: a guest searches an Egyptian city, opens a charter, and books a private trip, in English only. Owner tools, trust features, shared trips, and Arabic follow in later milestones.

## Problem and opportunity

FishingBooker shows the marketplace model works for fishing: search, listings with reviews, and online deposits, with about 31 charters already listed in Hurghada. It covers fishing only. This product serves the wider marine entertainment market in Egypt.

What sets it apart:

- **Beyond fishing:** snorkeling, island trips, and events on boats, alongside fishing.
- **Private and shared trips:** whole-boat bookings first, then seat-based shared trips.
- **Guest checkout:** no account needed to book.
- **Owner-set currency per trip:** each owner prices in the currency they choose.
- **Owner-published listings:** owners publish directly; a legal-team review adds a verified badge.

## Users

Three user types, with the guest as the focus of Milestone 1.

| User | Who | What they need |
| --- | --- | --- |
| Guest | Anyone booking a trip; no account required | Find a trip fast, trust the listing, book and pay a deposit, get confirmation |
| Boat owner | Lists one boat per listing and the trips on it; also enters crew details | Reach customers, control price, currency, inclusions, and rules, receive deposits and bookings |
| Platform admin | Your team and legal team | Moderate listings, handle reports and disputes, grant verified badges, configure commission |

## Product scope

The product sells boat trips in Egypt across several activity types, in two booking models.

- **Activity types:** fishing, snorkeling, island visits, and private or public events on boats, with more to follow. Each type defines its own attributes and filters; fishing adds type of fishing, technique, and target species.
- **Private trips:** a group books the whole boat for a set duration and departure time.
- **Shared trips (later):** individuals or groups book seats. The trip creator sets a minimum number of participants; if it isn't reached, the trip is cancelled and the deposit is refunded in full.
- **Listing model:** one boat per listing, with trips under it. Each trip sets its own price, currency, inclusions, rules, and cancellation policy.
- **Not in the product:** platform checking of licenses at go-live. Owners attest that the listing is legitimate and licenses are available on request.

## Core capabilities

Five capability areas make up the full product; Milestone 1 delivers a slice of the first two.

| Area | Capabilities |
| --- | --- |
| Discovery | Search by city, date, and group size. Filters: duration, price range, activity type, departure time, free cancellation, plus fishing filters when relevant. Charter detail pages with photos, trips, inclusions, rules, reviews. |
| Booking and payment | Guest checkout, online deposit (20% by default, which is also the platform commission), balance paid to the owner in cash or bank transfer, email and SMS notifications, owner-set currency per trip. |
| Owner tools | Sign-up by email and password or social login; one boat per listing with at least 5 photos and optional video; trips with price, currency, inclusions, rule flags, and cancellation policy; crew entry; availability; participant lists. |
| Trust and communication | Reviews only after a completed booking (automatic once the trip ends, unless disputed); verified badges from the legal team; owner attestation; in-site messaging; report button. |
| Administration | Listing moderation and automated content checks, dispute and refund handling, verification queue, commission settings. |

## Milestone 1: book a private trip

Milestone 1 lets a guest find a private boat trip in an Egyptian city and book it, in English only.

**User stories**

1. As a guest, I search by Egyptian city, date, and group size and see matching private trips.
2. I scan results as cards showing photo, title, boat, capacity, duration, price in the trip's currency, and a free-cancellation badge where it applies.
3. I open a charter detail page with photos, boat details, trip options (duration, departure times, price), inclusions, rules (alcohol, pets, children, music), cancellation policy, and the verified badge where granted.
4. I pick a trip, date, and group size, enter my name, email, and phone number, and pay the deposit online as a guest.
5. I receive a confirmation by email and SMS with a booking reference and what remains to pay the owner. The owner is notified too.

**Acceptance criteria**

- Results only include trips available on the chosen date for the chosen group size.
- Prices appear in the trip's own currency; the deposit is 20% of the trip price by default.
- A guest can complete a booking without creating an account.
- The detail page works on mobile browsers.
- All text is English, stored so that Arabic can be added later without rework.

**Out of scope for Milestone 1**

- Shared trips, Arabic and right-to-left layout
- Owner self-service (accounts, listing and trip creation)
- Filters beyond city, date, and group size
- Reviews, messaging, and reports
- Self-service cancellation and refunds

## Roadmap

Milestone 1 delivers guest booking, and each later milestone adds one layer on top. The order below is a proposal and carries no dates yet.

&#91;embedded content: roadmap · 5 proposed milestones\]

Only Milestone 1 is scoped in this document; Milestones 2 to 5 will be scoped before they start.

## Key business rules

These decisions apply across milestones; the rate and refund details are still to be set.

| Topic | Rule |
| --- | --- |
| Payment | The guest pays an online deposit; the owner collects the balance directly (cash or bank transfer). |
| Commission | The deposit is the platform's commission, 20% by default; the final rate is to be decided. |
| Currency | The owner sets the currency per trip; guests see and pay in that currency. Filtering and sorting by price will need a reference currency. |
| Cancellation | Each trip has a cancellation policy shown before booking. Refund rules for guest cancellations are to be decided. |
| Shared trips | The creator sets the minimum participants. The check runs 24 hours before departure by default; if unmet, the trip is cancelled and the deposit refunded in full. |
| Reviews | Only guests with a completed booking can review. A booking completes automatically after the trip ends unless a dispute is open. Owners cannot reply. |
| Verification | Listings go live on the owner's attestation. A verified badge for captain, charter, or boat comes from the legal team's review. |
| Content | Owners publish directly, with automated checks for inappropriate content and scams; the team does not edit owner text. |
| Participant data | Guests enter their name at booking; further safety details are handled by the owner on site. |

## Non-functional requirements

- **Security and privacy:** protect guest contact details and payment data by using a payment provider so card data never touches the platform; use least-privilege access in the cloud.
- **Localization readiness:** English first, but text and layouts built so Arabic and right-to-left can be added later.
- **Mobile first:** most browsing and booking should work well on a phone.
- **Search visibility:** destination and charter pages should be indexable by search engines.
- **Reliability:** a booking must never be lost or double-sold; the same slot cannot be booked twice.
- **Quality gates:** automated tests, a visual check of key pages, and performance and accessibility checks before launch.
- **Hosting:** AWS.

## Success metrics

Milestone 1 succeeds if guests can complete real bookings. These metrics are proposed; targets are to be set once there is a baseline.

| Metric | What it tells you |
| --- | --- |
| Search to charter-page rate | Whether results are relevant and appealing |
| Charter page to deposit-paid rate | Whether the page and checkout convince guests |
| Completed bookings per week | Overall traction |
| Checkout abandonment and failed payments | Friction in the payment step |
| Listings live per city | Whether supply is enough to make search useful |

## Risks, assumptions, and open questions

**Risks**

- **Scams and unreliable owners:** owners publish directly and collect cash, so a fake listing can cost guests their deposit. Mitigate with a report button, listing suspension with deposit refunds, the verified badge, and automated content checks.
- **Licensing and safety exposure:** the platform does not verify licenses at go-live. A local lawyer should review the terms of service, especially for events (alcohol, music, permits) and water activities.
- **Cancelled shared trips:** a 24-hour notice is short for travelers; consider a longer cutoff or an earlier warning.
- **Multi-currency pricing:** payment provider support, and comparing prices across currencies, need a design decision early.
- **Supply before demand:** search is only useful with enough listings in each launch city; the founder's on-the-ground connections in Egypt are the starting point for supply.

**Assumptions in this PRD (please confirm)**

- For Milestone 1, your team loads listings and trips through an internal admin, since owner self-service comes in Milestone 2.
- A booking is confirmed when the deposit is paid, with no owner approval step.
- Cancellations and refunds are handled manually by your team in Milestone 1.

**Open questions**

1. Which Egyptian cities launch first, and which payment provider will you use?
2. What are the final commission rate and the refund rules for guest cancellations?
3. When Arabic arrives, who translates owner content?
4. Which activity types follow fishing, and what attributes does each need?
5. How will the legal team's verification review work, and what evidence will it require from owners?
