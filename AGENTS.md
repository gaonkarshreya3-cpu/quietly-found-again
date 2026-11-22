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

## LostLink architecture
- Keep public report fields and private verification details in separate RLS-protected tables so public listings cannot disclose evidence.
- Use transactional database functions for claims, report changes and two-party return confirmation; browsers have read-only access to workflow state.
- Public listings load through an anonymous server function and Query options; owner data loads only within the authenticated layout.
- Keep auth identity in Cloud Auth without a profiles table, and store administrator permissions exclusively in the protected user_roles table.
- Store report photos in a private bucket with user-folder upload access and report-visibility read policies.
- Create submission notifications in the report INSERT transaction with a unique recipient/report event index so successful reports cannot lose or duplicate their notification.
- Verify administrator roles through authenticated server functions before privileged account/notification review; deny the admin route in its loader and hide only its existing navigation entry for students.
- Refresh notification queries every 15 seconds while mounted, as this project has no notification Realtime publication.
- Theme filled primary buttons through a dedicated button colour token so button palette changes do not recolour navigation, badges or other primary accents.
