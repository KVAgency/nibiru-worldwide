# NIBIRU Worldwide

Creators in every city of Europe sell tickets for Beach, Please! and NIBIRU and carry Global Records songs. Every click, ticket and euro is counted per video. When a video sells, its idea goes to creators in other countries, who film it in their own language.

Live: https://nibiru-worldwide.vercel.app

Hackstage 2026 entry by Alex and Darius. A working prototype, not an official festival site.

## Five parts

| Part | Address | What it does |
|---|---|---|
| Public | `/`, `/how`, `/join`, `/<name>`, `/s/<song>`, `/buy`, `/review` | A quiz that scores a creator by posts a day, followers and views, a page for every creator and every song in the visitor's language, a night map with the way from the visitor's city to the beach, a ticket button straight to the official shop, a test checkout for the demo, all links on one page |
| Creator app | `/app` | One recommended idea at a time, links, missions, a leaderboard by city, country, Europe and world, songs, friends, wallet, notifications. Installs on the phone |
| Artists | `/artists`, `/artist`, `/split/<id>` | Send a song and its 15 seconds, everybody who made it says yes to the split, the song climbs five steps, repost creators, see the money |
| Big screen | `/stage` | A QR code for the room. Whoever signs up sees their pass drop onto the screen |
| Team | `/hq` | How many people were reached, who they are and which video brought them, numbers and margins, creators, onboarding, outreach, campaigns, the check of every video, winners, missions, songs, artists, funnel, emails, insights, money |

## How it works

1. Every video gets its own link (`/l/<slug>`), so a ticket is tied to one video, one creator and one country.
2. Every visit, click, sale and decision is one line in an append-only ledger in Postgres. All numbers are computed from these lines, so they can always be replayed and checked.
3. A video is a winner when even the low end of its 90% range sells better than the average of its country (Wilson interval, at least 40 clicks).
4. The team recommends a winner to 48 creators. The product picks them: their country, what sells there, how well their audience fits, and who has posted without selling. Each one sees the idea with its first line in their own language, out of 17.
5. A video filmed from a recommendation has a link that remembers the idea. The creator who had it gets 1% of every ticket the others sell with it.
6. A song starts with ten paid videos. It opens in the next countries only when three gates are passed: viewers who tap, people who use it for free, and cost earned back. Nobody is paid before the split between artist, producer and label adds up to 100 and everybody has said yes.
7. A campaign ("a new name is on the line-up") reaches every creator in their language, by app, notification and email, with text and link ready to post.
8. Five levels, by tickets sold: Insider 5%, Performer 7.5% from 25, Elite Performer 10% from 50, All-Star Performer 12.5% from 150, Brand Ambassador 15% from 300. Three ways to be paid, by size: up to 20,000 followers the share alone, up to 100,000 the share and €50 for every 25 tickets, above that a fixed fee agreed first and the share.
9. Every creator has their own link for a song. It counts who opened the song and who went on to Spotify, Apple Music or YouTube Music. The platforms do not say who listened, so plays per creator are an estimate and marked as one.
10. People reached is an estimate too: views divided by how many of our videos one person sees on average. Age, gender, phones and hours are our estimates until creators connect their statistics. The page says so.
11. Nobody starts before they read the rules: the first screen of the app is a short message with one button, "I understand", and the team sees who pressed it. Every posted video is checked twice, first by the app (does the link open, is the ad label there, is it their own link), then by a person. A refused video leaves every number, and the creator reads why in their own language. All of it is explained in public on `/how`.
12. The planner in Numbers turns eight assumptions into a season. The middle case: 72 million views, 12,000 tickets, €1.44M in sales, €149,672 in costs, €9.6 back for every €1, or €4.8 if half of the tickets would have been sold anyway. Before VAT, artists and production.

## What is real and what is sample

Real: the quiz, login, links, clicks, test sales, commissions, levels, recommendations, notifications, campaigns, song uploads, splits, stream reports, the nightly job that reads YouTube and Soundcharts, Claude's texts when a key is set.

Real names: ten artists and songs of Global Records, with their release dates, links and the views of the official video on 12 December 2026 (`src/lib/roster.ts`). The 30 seconds are streamed from Apple Music and link to it; nothing is stored here. All videos, taps, streams and euros around them are sample numbers.

Sample: about 1,280 invented creators with invented sales, marked in the interface and removable with one switch. Invented creators answer a recommendation and film a new song by themselves, so both flows can be shown in a minute; real people always answer in their own app. With the sample switched off, only real clicks, posts, streams and sales are counted. Rates, gifts and song rules are drafts for the organiser and the label. One sample account carries the name, a photo and the public follower numbers of Selly; its sales are invented and every page with it says so.

## Run it

```
npm install
npm run dev
```

Opens on http://localhost:3400. Everything works without keys: the ledger is then a file in `.data/`. The optional settings are explained in `.env.example`.

```
npm test          37 tests for the quiz, levels, money, matching, winners, recommendations, songs, artists, margins and names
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

138 cities with coordinates and size class, written for this project. Country shapes from Natural Earth (public domain). Towns on the pass and on the night map from GeoNames (CC BY 4.0). Ticket buttons and travel guides link to the official pages of Beach, Please! and NIBIRU. Public follower numbers of the sample account: YouTube and creatordb.app, December 2026. Songs: the artist list of globalrecords.com, titles, dates and 30 second previews from Apple's search API, views of the official videos from the YouTube API, all on 12 December 2026. The sample creators are generated from a fixed seed in `src/lib/seed.ts`.

## AI

- **Built with:** Claude Code (Claude Opus 5.5). It wrote the code, the interface texts and the translations from our product decisions, and tested the result in a browser. The idea, the rules, the rates, the campaign logic and the choices are ours: we run two businesses, KV Agency and Esquina Archive, and brought the marketing and the direction. The chat is part of our hand-in.
- **Inside the product:** the Claude API (`claude-opus-5-5`) writes the first line of a winning idea in 17 languages, reviews a creator's video, turns team news into nine languages and proposes missions. A person approves everything before it goes out. Without a key, prepared texts are used.
- **What Claude receives:** kinds of video, countries, numbers. Never a name, an email or a username.
- No cloned voices and no generated faces.

All code was written at the event, on 12 and 13 December 2026. The idea and the plan were prepared before.
