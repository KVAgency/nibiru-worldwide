# NIBIRU Worldwide

Creators in every city of Europe sell tickets for Beach, Please! and NIBIRU and carry Global Records songs. Every click, ticket and euro is counted per video. When a video sells, its idea goes to creators in other countries, who film it in their own language.

Live: https://nibiru-worldwide.vercel.app

Hackstage 2026 entry by Alex and Darius. A working prototype, not an official festival site.

## Five parts

| Part | Address | What it does |
|---|---|---|
| Public | `/`, `/join`, `/c/<code>`, `/s/<song>`, `/buy` | Sign-up in four steps, a page for every creator and every song in the visitor's language, a test checkout |
| Creator app | `/app` | One recommended idea at a time, links, missions, line-up, songs, friends, wallet, notifications. Installs on the phone |
| Artists | `/artists`, `/artist`, `/split/<id>` | Send a song and its 15 seconds, everybody who made it says yes to the split, the song climbs five steps, repost creators, see the money |
| Big screen | `/stage` | A QR code for the room. Whoever signs up sees their pass drop onto the screen |
| Team | `/hq` | Numbers and margins, creators, onboarding, outreach, campaigns, winners, missions, songs, artists, funnel, emails, insights, money |

## How it works

1. Every video gets its own link (`/l/<slug>`), so a ticket is tied to one video, one creator and one country.
2. Every visit, click, sale and decision is one line in an append-only ledger in Postgres. All numbers are computed from these lines, so they can always be replayed and checked.
3. A video is a winner when even the low end of its 90% range sells better than the average of its country (Wilson interval, at least 40 clicks).
4. The team recommends a winner to 48 creators. The product picks them: their country, what sells there, how well their audience fits, and who has posted without selling. Each one sees the idea with its first line in their own language, out of 17.
5. A video filmed from a recommendation has a link that remembers the idea. The creator who had it gets 1% of every ticket the others sell with it.
6. A song starts with ten paid videos. It opens in the next countries only when three gates are passed: viewers who tap, people who use it for free, and cost earned back. Nobody is paid before the split between artist, producer and label adds up to 100 and everybody has said yes.
7. A campaign ("a new name is on the line-up") reaches every creator in their language, by app, notification and email, with text and link ready to post.

## What is real and what is sample

Real: sign-up, login, links, clicks, test sales, commissions, levels, recommendations, notifications, campaigns, song uploads, splits, stream reports, the nightly job that reads YouTube and Soundcharts, Claude's texts when a key is set.
Real names: ten artists and songs of Global Records, with their release dates, links and the views of the official video on 12 December 2026 (`src/lib/roster.ts`). The 30 seconds are streamed from Apple Music and link to it; nothing is stored here. All videos, taps, streams and euros around them are sample numbers.

Sample: 1,250 invented creators with invented sales, marked in the interface and removable with one switch. Invented creators answer a recommendation and film a new song by themselves, so both flows can be shown in a minute; real people always answer in their own app. With the sample switched off, only real clicks, posts, streams and sales are counted. Rates, gifts and song rules are drafts for the organiser and the label. No real person's data is in the sample.

## Run it

```
npm install
npm run dev
```

Opens on http://localhost:3400. Everything works without keys: the ledger is then a file in `.data/`. The optional settings are explained in `.env.example`.

```
npm test          24 tests for levels, money, matching, winners, recommendations, songs, margins and names
npm run build
```

## Connect a ticket shop

One call after every sale. A repeated order is counted once. `utm_content` is the link of the video, the shop gets it from us.

```
POST /api/sales
x-worldwide-key: <WEBHOOK_KEY>
{ "order_id": "1001", "code": "SELLY", "event_id": "bp27", "qty": 2, "amount": 250, "currency": "EUR", "buyer_country": "GB", "utm_content": "selly-trip" }
```

## Libraries

next, react, react-dom (MIT) · tailwindcss (MIT) · three (MIT) · d3-geo, topojson-client, world-atlas (ISC) · pg (MIT) · qrcode (MIT) · web-push (MPL-2.0) · @anthropic-ai/sdk (Apache-2.0) · country-flag-icons (MIT) · typescript (Apache-2.0)

Pictures, films, flags and type: see [docs/CREDITS.md](docs/CREDITS.md).

## Datasets

138 cities with coordinates and size class, written for this project. Country shapes from Natural Earth (public domain). Towns on the pass from GeoNames (CC BY 4.0). Public follower numbers of the sample account: YouTube and creatordb.app, December 2026. The sample creators are generated from a fixed seed in `src/lib/seed.ts`.

## AI

- **Built with:** Claude Code (Claude Opus 5.5). It wrote the code, the interface texts and the translations from our product decisions, and tested the result in a browser. The idea, the rules, the rates, the campaign logic and the choices are ours.
- **Inside the product:** the Claude API (`claude-opus-5-5`) writes the first line of a winning idea in 17 languages, reviews a creator's video, turns team news into nine languages and proposes missions. A person approves everything before it goes out. Without a key, prepared texts are used.
- **What Claude receives:** kinds of video, countries, numbers. Never a name, an email or a username.
- No cloned voices and no generated faces.

All work was done at the event, from Saturday 12 December 2026, 10:00.
