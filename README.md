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
- Pill positions are art-directed but irregular, with three depth planes. A nearby mouse gently attracts a pill, then the spring returns it to its original location. Pills are non-interactive and don't obstruct normal page controls. Touch and reduced-motion users get a static composition.
- Phone and feature animations are built from HTML/CSS, not flattened Figma screenshots. They are illustrative loops; no real medication records are created and no data is stored. Offscreen demo timers pause; reduced motion uses static states.
- The hero demonstrates the medication entry flow. The other panels demonstrate a reminder, timeline/calendar and treatment history. Exact UI copy/form details for later add flow steps and the empty Figma feature panels are proposed for visual review.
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
