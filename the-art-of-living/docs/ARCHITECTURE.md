# Architecture and data boundaries

```text
Browser / PWA
  React + TypeScript (bilingual editorial UI)
       | Supabase Auth JWT
       v
Supabase project
  Auth  -> PostgreSQL (RLS; user_id = auth.uid())
  Edge Function /coach -> OpenAI API (server-side secret)

Future ChatGPT App track
  ChatGPT Apps SDK -> MCP server -> same authenticated application services / database
```

## Data ownership
Every personal table carries `user_id` and has RLS enabled. A user can read or mutate only rows where `user_id = auth.uid()`. The service-role key must remain server-side and is not required by the browser application.

## AI context policy
The first version sends only the user's current message and selected coach mode. Future memory retrieval should be opt-in, scoped by user, and limited to the minimum useful context. Journal entries should not be automatically injected into every coach session.

## Bilingual contract
The language preference is explicit (`vi` or `en`). UI copy is centralized in `src/i18n/copy.ts`; the Edge Function chooses matching system instructions based on the selected language. Persist language on profiles and coach sessions once profile UI is implemented.

## Future MCP compatibility
Keep business logic in service functions and expose narrow read/write tools later: dashboard summary, search knowledge, save/list journal entries, manage principles, manage goals/habits, and weekly review. Use authenticated user identity from the MCP authorization context; never accept an arbitrary `user_id` from tool arguments.
