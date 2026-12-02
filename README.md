# PHOENIXDO

Responsive Vietnamese board-game platform homepage and lobby UI built with Next.js 14, React and TypeScript.

## Included
- Premium dark navy / purple / cyan visual identity and original phoenix SVG mark.
- Responsive homepage, search field, category chips and six original game catalogue entries.
- Create-room / join-room lobby interface with public/private selection and room-code input.
- No fake multiplayer: lobby actions clearly explain that backend integration is still required.

## Run locally
1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000`.

## Architecture for next stage
- `app/`: Next.js App Router pages and global styles.
- `components/`: reusable brand, game-card and lobby components.
- Add a backend adapter (for example Supabase) behind typed room/game services before implementing live rooms.
- Suggested future tables: `profiles`, `games`, `rooms`, `room_members`, `game_sessions`, `game_events`.
- Use database policies / server-side validation for room membership and game actions. Do not expose service-role keys in browser code.

## Current limitations
This deliverable is the homepage and lobby UI only. It does not create real rooms, authenticate users, persist data, or synchronize players. The buttons are intentionally honest placeholders until a backend is connected.
