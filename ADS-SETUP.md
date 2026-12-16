# Sissy Academy advertising setup

Configured publisher placements:

- **468×60 banner** — supplied zone: b949501a7617d345dc2701d47ab7cf39.
- **160×600 desktop vertical** — supplied zone: e3def0b017c46f2216e05be0c5db91e8, on viewports at least 900px wide.
- **160×300 mobile/tablet vertical** — supplied zone: 0ed561616d9ca401d4d20a14c3f01f6f, below 900px. The zone ID typo has been corrected.
- **Native banner** — container ID and script zone: 44e643f3da8e1de9eae785bcec8068ef.
- **Social Bar** — script hosted at sufae.com.
- **Popunder** — script hosted at carwheelcn.com, armed on first user interaction and capped at one load per browser every 24 hours.
- **Smart Link** — a labeled sponsored link to the supplied smartlink URL; it is not a display-ad slot.

## Empty-slot handling

Display placements are removed when their script errors or when no creative iframe/media appears within 15 seconds. Ad blockers, network restrictions, geo-targeting, or advertiser no-fill can still prevent an ad from being served; the site should not leave a large blank reserved area in those cases.

## Formats not supplied

No publisher zone IDs were supplied for 300×250, 320×50, or 728×90. These formats are not configured. The active banner is 468×60 and the mobile vertical unit is 160×300.
