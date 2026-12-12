# NIBIRU Worldwide

Creators in every city of Europe sell tickets for Beach, Please! and NIBIRU, post the festival's best seconds and carry Global Records songs. Every click, ticket and euro is counted per video. The videos that sell become ads in 17 languages.

Hackstage 2026 entry by Alex and Darius. A working prototype, not an official festival site.

## Four parts

| Part | Address | What it does |
|---|---|---|
| Public | `/`, `/join`, `/c/<code>`, `/buy` | Sign-up in four steps, a page for every creator in the visitor's language, a test checkout |
| Creator app | `/app` | Links, clip library, missions, line-up, songs, friends, wallet, notifications. Installs on the phone |
| Big screen | `/stage` | A QR code for the room. Whoever signs up sees their pass drop onto the screen |
| Team | `/hq` | Creators, outreach, campaigns, winners and ads, missions, library, songs, artists, funnel, emails, insights, money |

## How it works

1. Every video gets its own link (`/l/<slug>`), so a ticket is tied to one video, one creator and one country.
2. Every visit, click, sale and decision is one line in an append-only ledger in Postgres. All numbers are computed from these lines, so they can always be replayed and checked.
3. A video is a winner when even the low end of its 90% range sells better than the average of its country (Wilson interval, at least 40 clicks).
4. The team asks the creator for the ad rights. The creator says yes in the app and gets a fee and a share.
5. The winner runs in up to 17 languages and 3 first lines. Weak ads stop, strong ones get the money. The plan exports as a file for Meta Ads and TikTok Ads.
6. A campaign ("a new name is on the line-up") reaches every creator in their language, by app, notification and email, with text and link ready to post.

## What is real and what is sample

Real: sign-up, login, links, clicks, test sales, commissions, levels, notifications, campaigns, ad files, the 1080 × 1920 videos made in the browser, Claude's texts when a key is set.
Sample: 1,250 invented creators with invented sales, marked in the interface and removable with one switch. Ad results are simulated, because no money was spent on ads. Rates and gifts are drafts for the organiser. No real person's data is in the sample.

## Run it

```
npm install
npm run dev
```

Opens on http://localhost:3400. Everything works without keys: the ledger is then a file in `.data/`. The optional settings are explained in `.env.example`.

```
npm test          18 tests for levels, money, matching, winners, ads and names
npm run build
```

## Connect a ticket shop

One call after every sale. A repeated order is counted once.

```
POST /api/sales
x-worldwide-key: <WEBHOOK_KEY>
{ "order_id": "1001", "code": "LENA-7K", "event_id": "bp27", "qty": 2, "amount": 250, "currency": "EUR", "buyer_country": "GB" }
```

## Libraries

next, react, react-dom (MIT) · tailwindcss (MIT) · three (MIT) · d3-geo, topojson-client, world-atlas (ISC) · pg (MIT) · qrcode (MIT) · web-push (MPL-2.0) · @anthropic-ai/sdk (Apache-2.0) · country-flag-icons (MIT) · typescript (Apache-2.0)

Pictures, films, flags and type: see [docs/CREDITS.md](docs/CREDITS.md).

## Datasets

138 cities with coordinates and size class, written for this project. Country shapes from Natural Earth. The sample creators are generated from a fixed seed in `src/lib/seed.ts`.

## AI

- **Built with:** Claude Code (Claude Opus 5.5). It wrote the code, the interface texts and the translations from our product decisions, and tested the result in a browser. The idea, the rules, the rates, the campaign logic and the choices are ours.
- **Inside the product:** the Claude API (`claude-opus-5-5`) writes first lines for ads, reviews a creator's video, turns team news into nine languages and proposes missions. A person approves everything before it goes out. Without a key, prepared texts are used.
- **What Claude receives:** kinds of video, countries, numbers. Never a name, an email or a username.
- No cloned voices and no generated faces.

All work was done at the event, from Saturday 12 December 2026, 10:00.
