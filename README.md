# Nathan Wakeman

Portfolio and commissions site. One [Next.js](https://nextjs.org) app with the [Payload](https://payloadcms.com) admin built in, a SQLite database, and photos stored on disk.

**This repository is public. Never commit artwork, client photos, or personal writing.** They belong in the admin, and `.gitignore` blocks image files.

## Run it locally

Needs Node 22.23.5 or newer (or 24.22.3 or newer).

```
cp .env.example .env      # then fill in PAYLOAD_SECRET
npm ci
npm run payload migrate   # creates the database in ./data
npm run dev
```

The site is at http://localhost:3000 and the admin is at `/admin`. The first visit to the admin creates the first login.

## Host it on Railway

1. Create a service from this repository. `railway.json` sets the build, start, and health check.
2. Add a volume mounted at `/data`. It holds the database and every photo, so turn on backups for it. The site refuses to start on Railway without one.
3. Set `PAYLOAD_SECRET` (`openssl rand -hex 32`). For a draft, also set `DRAFT_SITE=1` and `DRAFT_PASSWORD`.
4. Generate a domain. The site picks up the address Railway reports; set `SITE_URL` only to override it.
5. Open `/admin` straight away and create the first login, because whoever gets there first owns it.
6. To fill a new site, open `/load` while signed in and choose the content file, which is kept outside this repository. It never changes a site that already has artwork.
7. To email inquiries, verify the site's domain at [Resend](https://resend.com), set `RESEND_API_KEY` and `EMAIL_FROM` (an address on that domain), and fill in "Send inquiries to" under Contact details in the admin. Every inquiry is saved in the admin first, with a note of whether its email went out.

Database changes apply when the site starts. Keep it to one replica, because SQLite lives on one volume.

## Drafts

`DRAFT_SITE=1` shows unpublished pieces and labelled placeholders, and asks search engines to stay away. `DRAFT_PASSWORD` puts the whole site behind one shared password (any username works). On Railway a draft stays closed until it is set. Remove both to go public.

A piece that shows a real person cannot be published until someone ticks "The family has given permission".

## Changing the content model

Edit `src/collections` or `src/globals`, then run `npm run generate` and `npm run payload migrate:create name-of-change`.
