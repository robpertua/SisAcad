# Sissy Academy advertising setup

Configured publisher placements:

- **468×60 banner** — zone b949501a7617d345dc2701d47ab7cf39. Placed after the page introduction, on screens 520px and wider.
- **160×600 vertical** — zone e3def0b017c46f2216e05be0c5db91e8, from 900px wide. A side rail on article pages from 1220px, otherwise in the content.
- **160×300 vertical** — zone 0ed561616d9ca401d4d20a14c3f01f6f, below 900px, midway through the content.
- **Native banner** — zone 44e643f3da8e1de9eae785bcec8068ef. After the article, before related guides.
- **Sponsored card** — the Smart Link URL in a small closable card. Shows after 40 seconds or 60% scroll, at most once per 24 hours, and opens a tab only on click. Settings are in assets/ads-config.js.

The Social Bar and popunder have been removed. About, contact, privacy, disclaimer and 404 pages carry no ads.

## Empty-slot handling

Display placements are removed when their script errors or when no creative iframe/media appears within 15 seconds. Ad blockers, network restrictions, geo-targeting, or advertiser no-fill can still prevent an ad from being served; the site should not leave a large blank reserved area in those cases.

## Formats not supplied

No publisher zone IDs were supplied for 300×250, 320×50, or 728×90. These formats are not configured. The active banner is 468×60 and the mobile vertical unit is 160×300.
