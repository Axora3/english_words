# Multiplayer

community.js uses the existing lazy Supabase client. The authenticated RPCs are ew_community, ew_arena_state and ew_room. The UI sends choices, ready state, room settings and consent. PostgreSQL owns identity, decks, scoring, timing, settlement and land revision. A player's public code is distinct from the login ID. [Arena contract](arena.md) and [migration order](database.md) cover the server boundary.

Private rooms are independent from ranked matchmaking. Reconnect with the room code. A player may host at most three unexpired unfinished rooms. Study mode exposes a combined group result. Host editing, direct friend-to-room notifications, shared focus scheduling and automatic cleanup of expired data are outstanding.
