# NO LOVE Cars Festival

Demo site for a fictional tuning meet in Pas de la Casa, Andorra, on 30 August 2027, presented by **Evolon**. The public site is in Spanish (Spain). It sells audience tickets and takes exhibitor applications, with a small organizer panel.

## Edit the event

All public copy lives in one file:

`src/data/event.ts`

Change the name (`name`, `wordmark`, `descriptor`), dates, city, venue, ticket prices, exhibitor fee, categories, prizes, lineup, FAQ and contact details there. The checkout reads prices from that file, so do not hardcode them anywhere else. Artist names in the file are fictional.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Node 22 is required (`node:sqlite`). The npm scripts already set `NODE_OPTIONS=--experimental-sqlite`.

The first request creates `data/voltaje.sqlite` and seeds example applications, one paid ticket order and a contact message. Uploaded and seed photos go to `data/uploads/`. Both are gitignored.

### Organizer panel

http://localhost:3000/admin

If `ADMIN_PASSWORD` is unset, the password is `voltaje-demo` (also written on the login screen).

Example applications, also listed on `/estado`:

| Estado | Correo | Código |
| --- | --- | --- |
| Seleccionada, lista de pago | hector.luna@example.com | VLJ-7K3PQA |
| Cuota pagada | nuria.beltran@example.com | VLJ-2M8CDE |
| Pendiente | marcos.vidal@example.com | VLJ-9Q4LWN |

## Environment

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `STRIPE_SECRET_KEY` | Stripe **test** secret (`sk_test_…`). Live keys are rejected. |
| `STRIPE_WEBHOOK_SECRET` | Signing secret from `stripe listen` or the dashboard endpoint. |
| `NEXT_PUBLIC_BASE_URL` | Public origin without a trailing slash. Used for Stripe return URLs. |
| `ADMIN_PASSWORD` | Panel password. Defaults to `voltaje-demo`. |
| `SESSION_SECRET` | Signs the admin cookie. Change it if you publish the site. |
| `RESEND_API_KEY` | Optional. Without it, mail is printed to the server log and stored in the panel. |
| `EMAIL_FROM` | From address for Resend. |

Without a Stripe key the site still runs. Ticket checkout and the exhibitor fee use a clearly labelled demo payment that writes the same paid state. When a test key is set, those buttons open Stripe Checkout / a Stripe Payment Link instead, and the demo shortcut turns off.

## Stripe test

1. Put `sk_test_…` in `STRIPE_SECRET_KEY`.
2. Set `NEXT_PUBLIC_BASE_URL` to the URL people use (for local dev, `http://localhost:3000`).
3. Forward webhooks:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

4. Copy the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`.

Card `4242 4242 4242 4242`, any future date, any CVC. The success page also confirms the session, so a return from Checkout is recorded even if the webhook is a few seconds behind. The webhook is what marks an exhibitor **pagado** if they pay and do not come back to the site.

Flow:

- Audience tickets: pick a tier and quantity. An order (`ENT-`) is stored as `pendiente`, then `pagado`.
- Exhibitor application: stored as `pendiente` with photos. In the panel, **Seleccionar** creates a one-time payment link and logs the email. After payment the status becomes `pagado`. **Rechazar** withdraws the link.

Statuses: `pendiente`, `seleccionado`, `rechazado`, `pagado`.

Applicants check progress at `/estado` with their email and `VLJ-` code.

## Deploy

Simplest path is a single Node process plus a persistent disk for `data/`:

```bash
docker compose up --build
```

Or, on a VM:

```bash
npm ci
npm run build
npm start
```

Keep `data/` on a volume. SQLite and the photo files are the database. This build is not meant for a serverless host that forgets the disk between requests.

## Scripts

- `npm run dev` — local site
- `npm run build` — production build
- `npm start` — serve the build
- `npm run typecheck` — TypeScript
