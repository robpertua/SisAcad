# Sissy Academy advertising layout

Supplied publisher tags integrated:
- 468x60 top banner (shown across screen sizes; iframe constrained on narrow screens)
- 160x600 vertical placement on desktop only (>=900px)
- 160x300 vertical placement on mobile/tablet only (<900px)
- Native banner before footer
- Social bar on all pages
- Popunder after a user pointer interaction, capped at one load per browser per 24 hours
- Smart link shown separately as a labeled sponsored link

Duplicate prevention:
- Ad initialization is guarded globally.
- Each placement checks for an existing slot before insertion.
- Exactly one vertical size is selected based on viewport width.
- Popunder uses one pointerdown listener, not separate click and touch listeners.

The supplied tags do not include 728x90, 320x50 or 300x250. Those zones are not created or fabricated. The available 468x60 banner is used instead.
