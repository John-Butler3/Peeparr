---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

# Surface brief: Peeparr app (all screens)

Scope: the whole web app shell and its shared building blocks (Home first), iPhone first.
Mode: operate.
Audience and job: the owner, on an iPhone in the evening, finding something to watch, requesting what's missing, watching it.
Constraints: keep the Peeparr name, red logo mark and red accent; existing navigation, routes, controls and behaviour stay; accessibility and reduced motion respected.
User steer: "Booth sign" chosen; "Make very nice animations to suit".

## Direction contract

THESIS: The app is the sign over a late-night booth: dark, quiet, and only what is live (playing, downloading, the tab you're on) is lit in red neon. It refuses the YouTube-clone grey-panel streaming grid.

OWN-WORLD: Oxblood-black lacquer ground (#120709 to #1a0a0c), warm off-white text (#efe6e0), unlit tube outlines in dim rose-brown, brand red #ff0033 as the lit tube with a soft glow, tungsten bulb amber #ffcf7a for counts and slide bulbs. Tall condensed sign lettering (Big Shoulders Display, uppercase) for page and section titles; Hanken Grotesk for everything read. No grey boxes: hierarchy by type scale; thumbnails one 16:9 shape, small 4px corners.

STORY: Open the app, the newest or best match fills the top with its name in sign lettering and one red play button; below, rows titled in sign lettering. The visitor sees at once what's on (lit) and what's waiting (unlit), plays or requests in one tap.

FIRST VIEWPORT: iPhone 390x844: logo top left; full-bleed banner (about 300px) with the title in 44px sign lettering bottom left and a red lit play button bottom right; marquee bulbs below count the slides; then "Pick up where you left off" in sign lettering and the first row; bottom tab bar with the current tab's icon as a lit red tube.

FORM: candidate 7 of 7 (neon peep-show booth sign), seed:fdf74028b2691ed3. Raises: type-scale hierarchy with no boxes (variable-font specimen); red reserved for live state (orienteering map); one dominant item per screen (zoo guide map); one thumbnail shape on one baseline (botanical folio).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature move and motion: a tube flickers on (two quick stutters, then steady glow) when something becomes live: the tab you switch to, a row's title as it enters, a play button on press, a download starting. Banner bulbs chase as slides advance. Reduced motion: lit state appears without flicker.
