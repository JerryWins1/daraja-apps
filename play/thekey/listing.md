# The Key — Google Play listing (draft, 1 Dec 2026)

Nothing here is published. It is the pack to upload once a Google Play developer account exists.

## What goes in the form

- **App name (30 max):** The Key
- **Short description (80 max):** One page that tells your family where everything is kept.
- **Category:** Lifestyle · **Price:** Free · **Ads:** No · **In-app purchases:** No
- **Website:** https://jerrywins1.github.io/daraja-apps/thekey/
- **Privacy policy:** https://jerrywins1.github.io/daraja-apps/shop/policies.html
- **Data safety form:** no data collected, no data shared. What a person types is saved only on their own phone.
- **Contact email:** Jerry's choice (it is shown publicly on the listing).

**Full description**

When something happens to you, your family has to find things. The will. The house deed. The insurance policy. Which bank. Who to call.

The Key is one page where you write down where each of those is kept. Not the papers themselves, and never a password. Only where to look, and who knows.

- Start with the papers families look for first. Tap "Add it" and write where it is kept.
- Five short sections: your pictures, your accounts, your important papers, the people to call, and anything else your family should know.
- Print one page. Keep one in a drawer and give one to the person you trust most.
- Nothing to sign up for. No account, no ads.
- Everything you write stays on your own phone. It is not sent to us or to anyone.

The Key is free. It is made by Daraja Studio, an affiliate of Loving InDeed, which helps orphans and students in Kenya.

## Pictures (in this folder)

- `icon-512.png` — the app icon, 512 × 512
- `feature-1024x500.png` — the banner at the top of the listing
- `phone-1.png` to `phone-4.png` — phone screenshots, 1080 × 1920

## Checked on 1 Dec 2026

- Chrome's own install check on The Key: no errors. Manifest: no errors. It works with no internet after the first open.
- Not checked: the Android package itself. It cannot be built in a cloud chat (Google's download host is blocked there), and nobody has run The Key from a Play install.

## Still to do, in order

1. **A Google Play developer account** ($25 once). An account in an organization's name skips the 12-testers-for-14-days rule that new personal accounts have; a personal one needs it for each app.
2. **Make the Android package** from https://jerrywins1.github.io/daraja-apps/thekey/ with PWABuilder (https://www.pwabuilder.com) or Bubblewrap. Package name suggested: `studio.daraja.thekey`. Let Google Play hold the app signing key (Play App Signing). The upload key that the tool makes is a secret: it stays with the account owner, never in this repo and never in a chat.
3. **Prove the website is ours.** Google gives a fingerprint once the package is uploaded. It goes in a file that must sit at `https://jerrywins1.github.io/.well-known/assetlinks.json`. That address is the root of the site, which needs a repository named `jerrywins1.github.io` (it does not exist yet) or a domain name of our own. Without it the app still opens, but with a browser bar across the top.
4. Upload the package and the pictures, fill in the form from this page, and send it for review.

## Done 3 Dec 2026

- Draft app created in the Loving InDeed, Inc. Play Console (organization account, identity and trader status verified).
  Name The Key, package `com.lovingindeed.thekey` (permanent), free, English (United States). Nothing is live.
- Testing rule: the dashboard shows closed testing as optional and offers "Create and publish a release" to the
  production track with no 12-testers-for-14-days step. Items stay greyed until the setup tasks are done, so look again then.
