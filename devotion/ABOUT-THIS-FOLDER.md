# The devotion app, built for this site

This folder is a **build output**, not source. The source is
[JerryWins1/Devotion](https://github.com/JerryWins1/Devotion).

## Why it is here

Netlify's free plan drops a floating badge on every page. On a real iPhone it
is not cosmetic: it sits over the bottom-right tab and **swallows the tap**, so
pressing Settings opens a Netlify advert instead of Settings. It covers Life
Group too, and the Back button during setup. Jerry found all of that on
9 December.

Serving it from this site removes the badge, costs nothing, and keeps every
Daraja app on one address.

## How to rebuild it

From a checkout of the Devotion repo:

```
EXPO_BASE_URL=/daraja-apps/devotion npx expo export --platform web --clear --output-dir dist-sub
```

then the contents of `dist-sub/` replace this folder. `app.config.js` in that
repo turns the environment variable into Expo's `baseUrl`; with it unset the
build is the ordinary domain-root one Netlify uses, so nothing has to be edited
and put back.

The base path matters because Expo bakes absolute paths into the HTML *and* the
JavaScript. A build made for one address does not work at the other, and the
failure is a blank page rather than anything that says why.

## `.nojekyll` is not optional

GitHub Pages runs Jekyll, and Jekyll ignores any folder whose name begins with
an underscore — which is every file Expo emits, in `_expo/`. Without that file
at the root of this repository the page loads and nothing on it works.

## What is in here

Everything the app needs, including `bible/kjv/` — the King James Version, one
file per book, about 4MB. It is public domain, which is why it can be carried
inside a free app and read out loud. No other translation is bundled and none
ever should be.

## Keeping it current

This is a snapshot. It does not follow the Devotion repo on its own. Rebuild it
by hand when something changes, or add an Action here that checks out Devotion,
builds with the base path above and commits the result — the same shape as
`.github/workflows/deploy-ai-door.yml`.
