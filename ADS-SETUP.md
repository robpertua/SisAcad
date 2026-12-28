# Sissy Academy advertising setup

Configured advertising:

- **468×60 banner** — zone b949501a7617d345dc2701d47ab7cf39. Placed after the page introduction, on screens 520px and wider.
- **160×600 vertical** — zone e3def0b017c46f2216e05be0c5db91e8, from 900px wide. A side rail on article pages from 1220px, otherwise in the content.
- **160×300 vertical** — zone 0ed561616d9ca401d4d20a14c3f01f6f, below 900px, midway through the content.
- **Native banner** — zone 44e643f3da8e1de9eae785bcec8068ef. After the article, before related guides.
- **Smart Link popunder** — opens from a visitor click after age verification, subject to browser popup permissions. Maximum 3 attempts per local calendar day and at least 5 minutes between attempts, tracked in that browser's localStorage.

The Smart Link is configured in assets/ads-config.js. The previous sponsored-card display is disabled. About, contact, privacy, disclaimer and 404 pages remain ad-free.

## Frequency-cap limitations

The popunder limit is per browser profile/device, not per IP. Clearing site data, using another browser, or switching devices resets the local cap. IP-based limits require support from the advertising provider.

Browsers may block popunders even when triggered by a real click. The site records an eligible attempt before opening so a blocked popup does not trigger repeated attempts on every click. When a browser permits the new tab, the script attempts to return focus to the SisAcad tab.

## Age verification

Ad scripts and popunder click handling initialize only after the visitor has confirmed the age gate. Returning visitors with a saved age confirmation are also recognized.

## Empty-slot handling

Display placements are removed when their script errors or when no creative iframe/media appears within 15 seconds. Ad blockers, network restrictions, geo-targeting, or advertiser no-fill can still prevent an ad from being served; the site should not leave a large blank reserved area in those cases.

## Formats not supplied

No publisher zone IDs were supplied for 300×250, 320×50, or 728×90. These formats are not configured. The active banner is 468×60 and the mobile vertical unit is 160×300.
