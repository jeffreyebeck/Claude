# Parking photo site

A public site where anyone can submit a photo of terrible parking. Nothing appears until you approve
it at `/admin`, where you drag over plates and faces to cover them.

The name ("Nice Parking, Asshole") is a placeholder. Change it in `lib/site.ts`, along with the offense
types and rating labels.

## How it treats photos

- Uploads are re-encoded at up to 1600 pixels, which drops GPS and all other metadata.
- Unapproved photos can be seen only by a signed-in admin.
- Publishing saves a new copy with your covers baked in and deletes the uncovered one.
- Rejecting or deleting a post deletes its photo. There is no undo.

## Run it locally

Needs Node 20.9 or later and Postgres. Tables are created on first use.

```sh
createdb parking
cp .env.example .env.local   # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run dev
```

## Test

```sh
createdb parking_test        # must be empty; tests write to it
npm run build
TEST_DATABASE_URL=postgres://localhost/parking_test npm test
```

## Deploy on DigitalOcean App Platform

1. Create a Spaces bucket with file listing restricted, and an access key for it.
2. Replace every `CHANGE_ME` in a copy of `.do/app.yaml` that you don't commit, and set `branch` to the
   branch holding this code.
3. Run `doctl apps create --spec <your copy>`.
4. After adding your own domain, set `SITE_URL` to it so share previews use the right address.

`CLIENT_IP_HEADER` must name a header your host sets itself. Otherwise visitors can fake their address
and get around the rate limits.

## Not included yet

Automatic plate detection, a CAPTCHA, email alerts for new submissions, user accounts. The text at
`/rules` is a plain-language draft that no lawyer has reviewed.
