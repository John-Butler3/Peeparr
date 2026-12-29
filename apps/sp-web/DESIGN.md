---
name: Peeparr
description: Your own library after dark, lit like the sign over a late-night booth.
colors:
  oxblood-black: "#120709"
  lacquer: "#1d0c11"
  lacquer-raised: "#24111a"
  warm-paper: "#efe6e0"
  dust-rose: "#b19d97"
  live-red: "#ff0033"
  tungsten: "#ffcf7a"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.01em"
  title:
    fontFamily: "Hanken Grotesk, -apple-system, sans-serif"
    fontSize: "0.975rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Hanken Grotesk, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Hanken Grotesk, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.12em"
rounded:
  card: "14px"
  logo: "10px"
  pill: "999px"
spacing:
  gutter-phone: "16px"
  gutter-desktop: "24px"
  grid-gap-phone: "12px"
components:
  control-field:
    backgroundColor: "rgb(239 230 224 / 8%)"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.pill}"
    height: "40px"
  control-row:
    backgroundColor: "rgb(239 230 224 / 8%)"
    textColor: "{colors.dust-rose}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 16px"
  control-row-selected:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.oxblood-black}"
    rounded: "{rounded.pill}"
    height: "36px"
  control-card:
    backgroundColor: "rgb(18 7 9 / 58%)"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    size: "28px"
  play-button:
    backgroundColor: "{colors.live-red}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    size: "56px"
  scene-card:
    backgroundColor: "{colors.lacquer}"
    rounded: "{rounded.card}"
---

# Design System: Peeparr

## Overview

**Creative North Star: "The Booth Sign"**

Peeparr is the sign over a late-night booth: a dark street, oxblood lacquer, and the only light coming from what is live. The tab you're on, what's playing, how far you've watched and the Play button glow in red neon. Everything else waits unlit. Titles are tall condensed sign lettering; everything you read is a warm, plain grotesk.

It is used on an iPhone in the evening, so it is dark first, says little, and puts the picture first. Hierarchy comes from type size and spacing, not boxes. It deliberately rejects the grey-panel streaming-site grid it replaced: no YouTube clone, no system font, no wall of explanatory copy.

Motion is part of the sign: tubes flicker on when something becomes live, the Home page moves with the scroll like a stage, and pages arrive out of a soft blur.

**Key Characteristics:**
- Oxblood-black ground with a slow drifting glow behind every page.
- Red is reserved for live state; amber (tungsten) marks the banner's bulbs, why a banner scene is shown, status bulbs and keyboard focus.
- Uppercase condensed titles over a quiet grotesk.
- No grey boxes; soft pills for controls, 14px corners for pictures.

## Colors

A night palette: near-black red, warm paper text, one red neon and one tungsten amber.

### Primary
- **Live Red** (#ff0033): the brand red and the lit tube. Play buttons, the active tab's icon and ring, watched-progress lines, the banner's progress line, text selection. Glows with `0 0 6px rgb(255 0 51 / 70%), 0 0 18px rgb(255 0 51 / 35%)`.

### Secondary
- **Tungsten** (#ffcf7a): marquee bulbs (banner dots), the banner's reason in its byline ("New in your library"), the Settings status bulb, requested/importing scene states, keyboard focus rings.

### Neutral
- **Oxblood Black** (#120709): the page ground.
- **Lacquer** (#1d0c11) / **Lacquer Raised** (#24111a): cards' empty state, menus, dialogs, dark logo tiles.
- **Warm Paper** (#efe6e0): text, the selected chip's fill, light logo tiles.
- **Dust Rose** (#b19d97): secondary text, unselected chips.

### Named Rules
**The Live Rule.** Red means live: playing, downloading, watched, the tab you're on. Never decoration, never focus.
**The Logo Rule.** A site logo always carries a thin outline in the opposite tone to what's behind it, so no logo can vanish into its tile.

## Typography

**Display font:** Big Shoulders Display (self-hosted variable, 600 to 900), fallback Arial Narrow. Tall, condensed and uppercase: sign lettering.
**Body font:** Hanken Grotesk (self-hosted variable, 300 to 800), fallback system sans. Warm, plain, readable at small sizes.

### Hierarchy
- **Display** (800, 3rem desktop / 2.6rem phone, line-height 0.95, uppercase): page titles.
- **Headline** (800, 1.9rem / 1.7rem phone, uppercase): Home row titles.
- **Banner title** (800, clamp(2.2rem, 4vw, 3.4rem), line-height 0.92, uppercase, two lines max).
- **Title** (600, 0.975rem / 0.875rem in two-across grids, two lines max): scene titles.
- **Body** (400, 0.875rem): bylines and metadata, in Dust Rose.
- **Byline** (400 to 600, 0.8125rem): source, date and the banner's reason; page totals in Dust Rose.

## Layout

The page gutter is 16px on phones and 24px on desktop. Home is a banner followed by horizontal rows (78vw cards on phones). Library and Scenes grids are two across on phones (gap 22px down, 12px across) and auto-fill on wider screens. The iPhone banner is 4:3 (at most 56vh), between a poster and the 16:9 preview. A floating pill tab bar sits at the bottom on phones; a 240px side guide shows on desktop.

## Elevation & Depth

Flat, with light instead of shadow. Depth comes from the drifting background glow, image gradients (`linear-gradient(to top, rgb(18 7 9 / 88%) ... transparent 55%)` under banner text) and neon glows on live things. Ordinary elements have no drop shadows.

**Shadow Vocabulary:**
- Live glow: `0 0 6px rgb(255 0 51 / 70%), 0 0 18px rgb(255 0 51 / 35%)`: Play, the active tab ring, progress lines.
- Bulb glow: `0 0 6px rgb(255 207 122 / 85%), 0 0 14px rgb(255 207 122 / 40%)`: the lit banner dot.

## Shapes

Pictures have 14px corners (cards, banner stage, site cards); controls are full pills; logo tiles have 10px corners. Borders are almost never used. Popular-site cards are 3:4 portrait; scene thumbnails are 16:9.

## Components

### Controls
One family in three sizes, all pills on a soft `rgb(239 230 224 / 8%)` fill with no border; press shrinks them to 0.94 to 0.96.
- **Field (40px):** search inputs, shuffle. Focus: a 2px Tungsten ring.
- **Row (36px):** sort and filter chips, "See all", row arrows, page buttons. Selected chip: Warm Paper fill, Oxblood text.
- **Card (28px):** buttons and the status badge on a thumbnail (favourite, mark watched) on `rgb(18 7 9 / 58%)` with a 6px blur; Play/Request beside a title is bare. On touch screens each has an invisible 8px extension so it taps at about 44px.
- **Selects** (Performers, Studios): 36px row pills; field labels are kept for screen readers only. Favourites-only is a chip, never a switch.

### Scene states
On a thumbnail's dark chip: in the library, Warm Paper; requested or importing, Tungsten; downloading, Live Red with a red ring; failed, a warning tint.

### Scene Card
A 16:9 thumbnail (14px corners), with the title in up to two lines and the byline below. Hovering drifts the picture in to 1.06 over 700ms; pressing shrinks the card to 0.97. The watched line is Live Red with its glow.

### Home Banner (signature)
A full-bleed stage. Its tag is in Tungsten small caps; its title is in sign lettering and rises in (760ms, blurred to sharp) on each new scene. The picture zooms slowly from 1.12 over 14s. The 56px Live Red Play button glows. The dots are tungsten bulbs, and the current one flickers on. While scrolling, it sinks back (scales to 0.9, fades to 0.1) as its title lifts away.

### Site Card
A 3:4 portrait: the site's newest scene, slightly blurred (5px, brightness 0.6), with the logo straight on it (soft halo or shadow by tone) and the name along the bottom.

### Navigation
On phones, a floating pill tab bar; the current tab sits in a lit red tube ring that springs between tabs, and its icon flickers on. On desktop, the side guide's current item gets a faint red tint and a glowing icon.

## Do's and Don'ts

### Do:
- **Do** keep red for live state only, using the Live glow.
- **Do** use Big Shoulders Display, uppercase, for page and row titles, and Hanken Grotesk for everything else.
- **Do** size controls at 40 / 36 / 28px pills on the shared fill.
- **Do** give every motion a reduced-motion path (no flicker, drift, tilt or scroll stage).
- **Do** use the easing `cubic-bezier(0.22, 1, 0.36, 1)` for anything that moves.

### Don't:
- **Don't** put content in grey panels; let type and spacing group things.
- **Don't** use red for focus, decoration or headings.
- **Don't** add kickers, ledes or explainer copy above sections.
- **Don't** introduce new control heights, radii or bordered buttons.
- **Don't** place a logo where it can blend in: let LogoContrastDirective pick its tile and keep the opposite-tone outline.
- **Don't** box status: Settings shows it as paper text with a tungsten bulb.
