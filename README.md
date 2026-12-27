# Forge AI Studio

Forge AI Studio is a mobile-first React Native game-building concept with a secured provider-neutral backend. It is an original interface inspired by professional 3D editor workflows and does not clone or claim Roblox Studio, Roblox IP, or Marketplace integration.

## What is included

- Dark, responsive mobile scene editor interface
- Specialized agent team for design, scripting, coding, testing, and content finding
- Learning Forge with skill tracks, XP, practice missions, and mastery progress
- Editable egg, creature, and character generation drafts
- Explorer list and object selection
- Stylized 3D-style viewport and editing tools
- Block, sphere, model, and spawn-object creation
- Quick object name and position editing
- AI agent chat with provider-ready server planning
- Local fallback scene recipes when the cloud provider is unavailable
- Asset/avatar/plugin catalog UI with add actions
- Publish review screen and server-only publishing boundary
- Express backend health, AI planning, and publish endpoints
- Docker deployment scaffold

## Start the backend

```bash
cd apps/server
npm install
npm run dev
```

The API runs at `http://localhost:8787`. Verify it with:

```bash
curl http://localhost:8787/api/health
```

Copy `.env.example` to `.env` for provider and publishing credentials. Do not place any secret in the React Native app.

For an OpenAI-compatible provider, set `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. For later real publishing, set `ROBLOX_API_KEY`, `ROBLOX_UNIVERSE_ID`, and `ROBLOX_PLACE_ID`; the included publish adapter intentionally stops before making a publish call until the exact signed API contract is confirmed.

## Start the mobile app

```bash
cd apps/mobile
npm install
npx expo start
```

Scan the QR code with Expo Go for Android or iOS, or run it in a browser. Android devices cannot use `localhost` to reach the API; change the fetch URL in `App.js` to the computer's LAN IP, for example `http://192.168.1.20:8787`.

## Integration phases

1. Use the included scene format and local/fallback agent to validate workflows.
2. Add a real provider through the provider-neutral `/api/agent/plan` endpoint.
3. Replace the stylized viewport with a licensed 3D engine and scene serializer.
4. Add authenticated projects, model imports, avatar creation, and plugin manifests.
5. Use sandboxed plugin workers with no network/filesystem access by default.
6. Add official catalog APIs only through terms-approved integrations.
7. Add Roblox Open Cloud publishing only after completing OAuth/API-key authorization and place/version contract validation.

## Publishing and plugin safety

Secrets stay on the server. Publish requests need authentication, role checks, approval records, request signing, and audit logs. Third-party plugins must execute in an isolated worker/container with a narrow capability API, resource limits, signed packages, and explicit user consent. The UI in this prototype does not execute third-party code or publish an experience.
