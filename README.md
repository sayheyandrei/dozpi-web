# Dozpi website

First website iteration based on the 1920px Figma frame [254:5431](https://www.figma.com/design/3rT8Yg51qWNEcJc8JaZjdn/Dozpi?node-id=254-5431). Static HTML/CSS/JavaScript with no framework, build step, backend, third-party scripts, analytics or cookies.

## Run locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. No dependencies are required for the website itself.

## Visual and motion implementation

- Figma colors, section sequence, wording, type family and desktop spacing. Fraunces is local; SF Pro is used on Apple platforms via the system font, with locally hosted Inter elsewhere.
- The 1920px reference is the only web layout available; tablet and mobile breakpoints are proposed responsive adaptations.
- The supplied three RGBA sheets are sliced into 30 separate transparent WebP assets. A light alpha-noise cleanup preserves the source silhouette and pixels. See `scripts/split-pills.py` for repeatable extraction from the original three sheets.
- 73 sprite instances use the 30 original images at 1.48× the original widths, with irregular positions across three depth planes. The rear and middle planes remain sharp; only foreground sprites use a 2.7px desktop blur. All visible sprites respond to a continuous bounded magnetic field and frame-rate-independent critically damped spring. Fine-pointer discrete wheel scrolling eases toward the target; touch and small trackpad events retain native momentum. Reduced motion uses a static composition.
- Phone and feature animations are built from HTML/CSS, not flattened Figma screenshots. They are illustrative loops; no real medication records are created and no data is stored. Offscreen demo timers pause; reduced motion uses static states.
- The hero demonstrates the medication entry flow. The other panels demonstrate a reminder, timeline/calendar and treatment history. The add flow now follows the actual iOS ConversationScript and AddFlow.swift at c48a377: kind → scan/manual → check name and strength → schedule (including a two-column Time sheet) → Add. Timeline uses the three-tab segmented control and native status wording. The web reconstruction is illustrative, not a native iOS render; exact font rasterization, remaining component geometry and motion must still be reviewed against the device.
- As the iOS app is not yet released, App Store, approved policy/terms, support and contact destinations are deliberately unset in `script.js` (`releaseLinks`). Buttons open clear pre-release notices instead of fake destinations. Replace these with approved URLs before publishing.

The website is a separate repository from the iOS application. Do not copy iOS project files here.

## Verification

The 30 extracted sprites were visually inspected together against the dark green background. All HTML/CSS/JS asset references, all sprite names, and JavaScript syntax were validated. A browser smoke test is included at `scripts/smoke-test.cjs`. It covers responsive widths 1920, 1440, 768, 390 and 320, FAQ, dialogs, animation phase changes, cursor attraction and return, and pausing offscreen.

Run it in a development environment with Playwright and its Chromium browser installed:

```sh
# Start the server in a separate terminal:
python3 -m http.server 8753
# With Playwright installed:
node scripts/smoke-test.cjs
```

The current build environment did not contain a working Chromium executable and the browser download was blocked. The browser test is therefore pending, as is visual review of all responsive layouts, Safari, animation timing and the exact iOS UI.
