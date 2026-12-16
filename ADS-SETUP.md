# Sissy Academy advertising setup

The site now has responsive, labeled ad placements on all pages:
- Header leaderboard: 728x90 desktop / 320x50 mobile
- Inline rectangle: 300x250
- Native recommendation slot
- Social bar integration point
- Popunder integration point with a local 24-hour trigger cap

## Important: provider is not connected yet

No advertising network or zone IDs were supplied. Therefore the live configuration ships with empty provider fields and ads remain inactive. This avoids loading a guessed third-party script or sending visitors to an unapproved network.

## Configure a compatible adult ad provider

Edit `assets/ads-config.js`:
1. Set `providerScriptUrl` to the exact HTTPS script URL supplied by your network.
2. Set `publisherId` and each applicable `zones` value from your publisher dashboard.
3. The provider script must expose `window.SissyAdsProvider` with:
   - `renderSlot({ element, format, zoneId, publisherId })`
   - `initSocialBar({ zoneId, publisherId })`
   - `initPopunder({ zoneId, publisherId, frequencyCapHours })`
4. Enable `showPlaceholders` only when previewing placements before a provider is connected.

Ad providers often use their own tag snippets and APIs. If your network does not expose this adapter interface, its exact official tag/integration instructions must be adapted before enabling it. Do not paste untrusted ad snippets into the site.

## Placement behavior
- The responsive header slot switches between 728x90 and 320x50 using CSS.
- The 300x250 rectangle appears within the main content area.
- Native appears before the footer.
- Social bar initializes site-wide when enabled and its zone is configured.
- Popunder is loaded only after a user interaction and at most once per configured interval per browser. The network may also apply its own frequency cap.
- Ad slots are labeled "Advertisement" and are not styled as site navigation or lesson controls.

Review your provider's adult-content, privacy, consent, and geographic requirements before activation.
