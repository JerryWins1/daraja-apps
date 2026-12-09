# The devotion app, built for this site

This folder is a **build output**, not source. The source is
[JerryWins1/Devotion](https://github.com/JerryWins1/Devotion).

## Why it is here

The app lives at https://dailydevotionondaraja.netlify.app, and Netlify's free
plan drops a floating advert across the bottom of every page — which sat on top
of the Next button during setup until the screens were given room to clear it.
Serving it from this site instead removes the advert, and keeps every Daraja app
on one address.

## How it was built

Expo bakes absolute paths into both the HTML and the JavaScript, so a build
served from a sub-path has to be told about that sub-path at build time:

```jsonc
// app.json, in the Devotion repo
"expo": {
  "experiments": { "baseUrl": "/daraja-apps/devotion" }
}
```

then

```
npx expo export --platform web --clear --output-dir dist-sub
```

and the contents of `dist-sub/` replace this folder.

**The `.nojekyll` file at the root of this repository is not optional.** GitHub
Pages runs Jekyll by default, and Jekyll ignores any folder whose name starts
with an underscore — which is every file Expo emits, in `_expo/`. Without it the
page loads and nothing on it works.

## What is in here

Everything the app needs, including `bible/kjv/` — the King James Version, one
file per book, about 4MB. It is public domain, which is why it can be carried
inside a free app and read out loud. No other translation is bundled and none
ever should be.

## Keeping it current

This is a snapshot. It does not update when the Devotion repo does. Either
rebuild it by hand when something changes, or add a GitHub Action to this
repository that checks out Devotion, builds with the baseUrl above and commits
the result — the same shape as `.github/workflows/deploy-ai-door.yml`.
