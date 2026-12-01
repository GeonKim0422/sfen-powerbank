<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep business data in the six named application tables; protected user_roles links Cloud Auth identities to User and mirrors its role to prevent client-controlled privilege escalation.
- Enforce permissions, fixed session expiry, reset exclusion and business writes in PostgreSQL transactional functions; ordinary server functions call them as the authenticated user so RLS is retained.
- Keep account initialization and its published initial password in server-only code; deterministic synthetic emails adapt user IDs to built-in password authentication without exposing email inputs.
- Keep each content screen in a dedicated TanStack route and reusable views in features/battery; shared queries load a permission-scoped snapshot and mutations invalidate it.
- Render certificates with dynamically imported pdf.js in their container's own document; private byte requests are separately authorized for preview, opening and downloading.
- Time refresh rules (charge completion, overdue, long-term) live in app_time_refresh with tr_charge per battery; every server function touching batteries or rentals calls it first so determinations are recorded before display.
- Admin battery operations (repair, collect, dispose) share app_maintenance; list filters on screens mirror its server-side eligibility checks.
