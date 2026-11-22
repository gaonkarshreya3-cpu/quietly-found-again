# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## LostLink administrator setup

LostLink uses Lovable Cloud. You do not need a separate database dashboard or private key.

1. Create an account through the existing **Create account** screen, if you have not already registered. Complete any email confirmation requested by the app.
2. Send the existing account email in the Lovable project chat and ask to assign it the administrator role. Never send your password. The project owner can authorize this assignment; students cannot promote themselves through the website.
3. Alternatively, in the Lovable editor, open **View Backend**, then **Database**. Open **Manage → SQL editor**. Only a trusted project owner should execute the SQL below.
4. Replace `YOUR_REGISTERED_EMAIL` with the exact registered email, and run the lookup first. Proceed only if it identifies the intended account.

```sql
select id, email
from auth.users
where lower(email) = lower('YOUR_REGISTERED_EMAIL');
```

Assign the role using the existing role table (this does not change the account or its reports):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('YOUR_REGISTERED_EMAIL')
on conflict (user_id) do update set role = excluded.role;
```

Verify the assignment:

```sql
select u.email, r.role
from auth.users u
join public.user_roles r on r.user_id = u.id
where lower(u.email) = lower('YOUR_REGISTERED_EMAIL');
```

5. Sign out of LostLink and sign back into that account. Open **My dashboard → Administration** in the existing sidebar, or visit `/admin` on the app.
6. Administration has **reports**, **concerns**, **claims**, **history**, **users**, and **notifications** views. Use the report-type selector for lost/found reports; archive invalid reports, resolve concerns, review registered accounts and mark notifications as read.
7. Test a separate ordinary student account: Administration should be absent from the sidebar, and visiting `/admin` should return it to `/dashboard`. Database policies and server checks also block self-promotion and privileged reviews.

### Verification status

- Lost and found reports were submitted through the real signed-in form; each produced one persistent notification containing item name, report type, category, location and submission time.
- Notifications survived refresh and a restored sign-in; unread badges and marking notifications as read worked.
- Live regression tests verified duplicate prevention and rejection of student administrator assignment.
- Student navigation and direct `/admin` denial were checked in the browser.
- The first administrator has not been assigned: account confirmation is still required, and administrator-only actions remain unverified.
- The clarified colour request applies to all formerly dark-purple filled buttons: they now use #BC96CD with dark readable text. Navigation, page backgrounds, coral buttons and other colours are unchanged.
- An intermittent existing item-detail hydration warning appeared during repeated browser visits; reporting and notifications completed. No unrelated page redesign or workflow change was made.
