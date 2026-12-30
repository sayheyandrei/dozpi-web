# Dozpi website

Static HTML/CSS/JavaScript built from the 1920 px Figma frame [254:5431](https://www.figma.com/design/3rT8Yg51qWNEcJc8JaZjdn/Dozpi?node-id=254-5431). No framework, build step, backend, third-party scripts, analytics or cookies.

## Run locally

```sh
python3 -m http.server 8080
```

## Deployment

Vercel is connected to this repository. `main` is production (https://dozpi-web.vercel.app); every other branch gets a preview deployment. Merge into `main` only after visual approval.

## Files

| File | Contents |
| --- | --- |
| `index.html`, `styles.css` | Page. `--u` is one Figma pixel of the 1920 px frame; tablet and phone layouts are adaptations of it. |
| `script.js` | Info dialog, floating pills (non-overlapping resting places; a magnet with its own speed per depth plane, no collisions), inertial wheel and trackpad scrolling, FAQ. |
| `motion.js` | Springs with the `(duration, bounce)` pairs of `DozpiMotion.swift` and the pausable demo runner. |
| `app.js`, `app.css` | Dozpi screens in the app's 375 × 812 pt coordinate system the scroll-driven sheet and the four looping scenarios. |
| `assets/type` | Headings and price as Figma outlines (the display optical size of Fraunces). Change the text there, and the hidden text in `index.html`, together. |
| `assets/ui` | Original icons from the iOS asset catalogue and the Figma file. |
| `assets/sketch` | Hand-drawn phone and card strokes from Figma. |
| `assets/pills` | 30 original pill images, sliced by `scripts/split-pills.py`; `blur/` holds the foreground copies made by `scripts/blur-pills.py`. |

## Demonstrations

Nothing is stored or sent; all data is illustrative. Screen copy, sheets and dose statuses follow the iOS sources at `28a9025`, including the 20-minute quick-mark window: future and overdue doses have no active checkbox.

- Hero: the phone is pinned while page scroll lowers Home's green surface into Medication Details, and back.
- Add card: questions, choices and fields fade up one by one into fixed places.
- Reminder card: reminders stack like on the Lock Screen, spread into a list, then one opens its three actions.
- Timeline card: three dates switch over dose rows that never move.
- Last phone: the "now" line travels down the day and doses are marked; the screen follows only when the day is longer than the phone.

The demos draw no tap marks, no press effects, no blur and never zoom a screen.

Demos pause off screen and in hidden tabs. With reduced motion the page is static.

The screens are a web reconstruction, not captures of the native app. On non-Apple systems the system fonts fall back, so line breaks inside the demos can differ.

## Internal pages and price

`privacy.html`, `terms.html`, `support.html`, `contact.html` (footer links open them as an inset sheet over the site; visited directly they look the same, close button in `page.js`). The privacy and disclaimer text is the app's own (`Settings.swift`); terms, support and contact are pre-release placeholders.

`api/geo.js` (Vercel Edge Function) returns the visitor's country; `script.js` swaps the currency. The price points in `script.js` are placeholders until matched with App Store Connect. Test with `?country=RU`.

## Second pill layout

`?pills=2` swaps the hero-style floating pills for one plane of top-view pills, thinner towards the middle, (`assets/pills/surface/`, cut from three sheets by `scripts/cut-surface-pills.swift`). The default layout is unchanged.

## Verification

Needs Node 22 and Google Chrome; no packages. Serve the folder on port 8753, then:

```sh
node scripts/motion-test.cjs
node scripts/smoke-test.mjs
```

The browser test covers ten widths from 2560 to 320 px (overflow, clipped headings, console errors), dialog and FAQ, pill overlap, full-width footer, magnet attraction and return, the scroll-driven sheet, a full cycle of every demo and pausing off screen.

Not yet checked: Safari, physical iPhones and iPads.

## Before publishing

App Store, privacy, terms, support and contact destinations are still unset in `releaseLinks` (`script.js`); the buttons show pre-release notices.
