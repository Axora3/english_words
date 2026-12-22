# Optional learning assistant

The static site has no AI service. Scripted conversations, journal writing and the daily plan work locally. The development server exposes an opt-in POST endpoint at `/api/learning-assistant`. Set process environment variables on the server before running `npm run dev`.

| Variable | Value |
| --- | --- |
| EW_AI_ENABLED | 1 to enable |
| EW_AI_PROVIDER | Public provider display name |
| EW_AI_ENDPOINT | Trusted HTTPS chat completions URL with path and no query credentials |
| EW_AI_MODEL | Model supported by that provider |
| EW_AI_KEY | Server-only bearer credential |

Use the command to check AI availability under Conversation or Journal. The availability request contains no study data. Each subsequent submission needs explicit consent. The service receives the separate text field, requested feedback type, language and estimated level. Keep private material out of this field. The app leaves saved journal entries and raw audio on the client. Browser speech recognition may use an online service. The assistant offers a single conversational reply or writing suggestions per submission. It retains no server conversation history.

The local endpoint verifies origin and host, requires a custom request header, limits payloads to 16 KB, and permits 5 calls per rolling minute and 30 per rolling day per development process. A restart clears local quotas. Requests stop after 10 seconds and service errors are redacted. The adapter accepts any compatible provider with bearer authentication. The server disallows redirects. No real provider credentials were used for testing.

For hosted use, supply a separate authenticated server endpoint with an atomic shared quota store and a verified account passed to `createLearningAssistant` in `tools/learning-3-ai.mjs`. Review the provider's data retention policy and terms before enabling. Keep credentials outside static files and browser configuration. The development handler is limited to loopback. The assistant endpoint and credentials are excluded from the static build.
