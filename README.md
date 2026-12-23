<div align="center">

# HoloHand: Earth Science Edition

**Hand-gesture control of exploded 3D models in the browser, with measured recognition accuracy and an Earth's Interior model**

[![Live app](https://img.shields.io/badge/live_app-holohand--earth.vercel.app-1971c2?style=flat-square)](https://holohand-earth.vercel.app) [![Original: Tuba Khan](https://img.shields.io/badge/original-Tuba_Khan-2f9e44?style=flat-square)](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D) [![Code: MIT](https://img.shields.io/badge/code-MIT-868e96?style=flat-square)](LICENSE)

<a href="https://holohand-earth.vercel.app"><img src="docs/media/earth.webp" width="100%" alt="The Earth's Interior model: the closed globe opens so the mantle and core halves separate and the crust pieces move outward, the view rotates, and clicking a layer shows the upper mantle's description in the side panel"></a>

<sub>The Earth's Interior model, added in this fork.</sub>

**[Open the app](https://holohand-earth.vercel.app)** · [Results](#main-results) · [Recognition](#gesture-recognition) · [Changes](#changes-to-the-gesture-engine) · [Earth model](#earths-interior-model) · [Camera privacy](#camera-privacy) · [References](#references)

</div>

This is a fork of [HoloHand](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D) by **[Tuba Khan](https://github.com/tubakhxn)**, who created the idea, the renderer, the original four models and the app design. In this fork, [Ibaad Sidik](https://github.com/IbaadGEO) measured gesture recognition, corrected the errors found, built a guided test mode and added the Earth model. Hand landmarks come from MediaPipe (Zhang et al., 2020).

## Main results

- Recognition of pointing rose from 0% to 100% with the hand still, and to 95% while sweeping across parts.
- Pinch and drag rose from 0% to 97%.
- False gestures on a relaxed hand fell from 25% to 5%.
- Unwanted highlight changes fell from between 1.5 and 2.8 per second to 0.12 or fewer on all four original models.
- The latest guided test passed all nine steps. Three of the nine full runs did so.

These figures are from one person, one webcam and one room. Other hands and lighting may need different thresholds.

## Gesture recognition

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/recognition-dark.svg">
  <img src="docs/media/recognition-light.svg" width="100%" alt="Dot chart of recognition in the first guided test and in run 2: pointing held still 0 to 100%, pinch and drag 0 to 97%, pointing while sweeping 0 to 95%, move 20 to 99%, fist 90 to 100%, open palm 80 to 85%, peace sign 100% both times, two hands 84 to 83%.">
</picture>

<sub>Percentage of the time each gesture was recognised, in the first guided test and in run 2. The first test already included an initial round of fixes.</sub>

The guided test prompts one gesture at a time and scores how often it is recognised, excluding the first second of each step. It also records highlight steadiness, part selection and accidental model changes. A step passes at 80% recognition or more, 10% false gestures or fewer on a relaxed hand, and 0.5 highlight changes per second or fewer. These limits were chosen for this project. Adding `?debug` to the URL opens the test.

### All full runs

| Run | Where, model | Steps passed | Notes |
|---|---|---|---|
| 1 | Local, jet engine | 8 of 9 | fast sweep lost tracking |
| 2 | Local, jet engine | **9 of 9** | after the stray second-hand fix |
| 3 | Local, Earth | 5 of 9 | open and aim started over 5 s late |
| 4 | Local, Earth | 8 of 9 | pinch grabbed a neighbouring layer, which led to the "grab the locked part" fix |
| 5 | Local, Earth | 8 of 9 | aim flickered on the closed globe (0.8/s) |
| 6 | Live, sports car | 6 of 9 | open 65%, pinch grabbed a neighbouring part, relaxed hand 19% false |
| 7 | Live, Earth | 7 of 9 | a moving point read as peace and switched model, which led to the "hold still" fix |
| 8 | Live, Earth | **9 of 9** | no accidental model switch; relaxed hand exactly at the 10% limit |
| 9 | Local, jet engine | **9 of 9** | after the hand-tracking fix: point, pinch and peace 100%, relaxed hand 0% false |

<details>
<summary>First guided test against run 2, step by step</summary>

| Test step | First guided test | Run 2 (`?debug`) |
|---|---|---|
| Open palm | 80% | ✅ 85% |
| Fist | 90% | ✅ 100% |
| Move | 20% (label only; rotation worked) | ✅ 99% |
| Point, sweeping across parts | 0% | ✅ 95% |
| Point, holding on one part | 0% | ✅ 100%, locked, 0.4 highlight changes/s |
| Pinch and drag | 0% | ✅ 97%, grabbed the aimed part |
| Relaxed hand (should be no gesture) | 25% false point | ✅ 5% false |
| Peace | 100%, but switched model 6 times while held | ✅ 100%, exactly one switch |
| Two hands | 84% | ✅ 83% |

</details>

## Changes to the gesture engine

### Baseline recording

A 78-second recording of every gesture was logged ten times a second. The detected gesture changed 133 times, and 64 of these detections lasted 0.2 s or less. Pinch was detected for 14.5 s, mostly in error, and point for 0.2 s in total. Peace never changed the model. The median frame rate was 40 fps, so speed was not the cause.

Each problem was reproduced as an offline test with synthetic hand poses before it was corrected. The script now runs 23 checks, and four of the original cases failed on the original code.

### Point and pinch

A finger pointing at the camera appears short, and MediaPipe's 3D landmarks also compress the depth. The two gestures therefore had almost the same measurements:

| | Index extension (tip-to-wrist ÷ knuckle-to-wrist) | Thumb-to-index gap (hand sizes) |
|---|---|---|
| Pointing at the screen | 1.32 | 0.22 |
| Pinching | 1.27 | 0.23 |

No threshold separates them. The pointing gesture was changed to an upward point, with the fingertip moved over a part.

### Part selection

The original code selected the nearest sample point again in every frame. Selection now keeps the current part until another is clearly closer. Both versions were tested on the real scene with an assumed 8 px fingertip wobble:

| Model | Highlight changes per second | Selection locks within 1 s |
|---|---|---|
| Jet engine | 1.46 → 0.05 | 83% → 99% |
| Radial engine | 2.33 → 0.04 | 76% → 99% |
| Sports car | 2.82 → 0.12 | 77% → 97% |
| Brain | 1.98 → 0.02 | 77% → 99% |

### Accidental model changes

In run 7, a raised middle finger during a sweep was classified as a peace sign and changed the model. Peace now requires a still hand (palm below 250 px/s for 0.15 s, about 0.4 s in total). Run 8 passed all nine steps, with no accidental change.

### Hand identity

MediaPipe's left and right labels can swap between frames. The app used these labels to follow each hand, so one hand could be counted as two, which restarted gestures and triggered two-hand zoom. Hands are now followed by position. Four offline checks with a label that swaps every frame failed before the change and pass after it. Run 9 passed all nine steps.

## Earth's Interior model

The model is a cutaway of the Earth in an **Earth science** group (key `5`). When opened, the mantle and core layers split into halves that show their cross-sections, and the crust separates into eight pieces.

| Layer | Depth | Description in the app |
|---|---|---|
| Crust | surface to about 35 km (5–10 km under oceans, 30–70 km under continents) | eight pieces, a simplified representation of tectonic plates |
| Upper mantle | to 410 km | the rigid top forms the lithosphere with the crust, above the weaker asthenosphere |
| Transition zone | 410–660 km | denser mineral forms that may hold large amounts of water (Pearson et al., 2014) |
| Lower mantle | 660–2,890 km | over half of Earth's volume, solid rock that flows very slowly |
| Outer core | 2,890–5,150 km | liquid iron and nickel, whose flow generates the magnetic field |
| Inner core | 5,150–6,371 km | solid iron and nickel at roughly 5,000–6,000 °C (Anzellini et al., 2013) |

Layers below the crust are drawn to scale from standard reference depths (Dziewonski and Anderson, 1981). The crust is drawn about six times thicker than its real thickness, which is stated in the app.

On the closed globe, the crust overlaps the inner layers. The highlight changed 0.8 times per second in one run there, against 0 to 0.4 on other models. Opening the model removes the overlap.

## Controls

<img src="docs/media/models.webp" width="100%" alt="The five models: turbofan jet engine, radial aircraft engine, sports car, human brain and Earth's interior">

<sub>Jet engine, radial engine, sports car and brain by Tuba Khan. Earth's Interior added in this fork.</sub>

| Gesture | Effect |
|---|---|
| Open hand slowly | Opens the model. The white arc on the gold ring shows how far |
| Close the hand, or fist | Closes the model |
| Move or twist the hand | Rotates and tilts the model |
| Point up | Highlights the part under the fingertip. Holding still locks it |
| Pinch | Drags the highlighted part. Releasing returns it |
| Two hands | Zoom |
| Peace sign, held still for about 0.4 s | Next model |

With a mouse, dragging rotates, scrolling zooms and clicking selects a part. `Space` opens or closes the model, `←` `→` or `1`–`5` change it, and `R` resets the view. The app also works without a camera.

<details>
<summary>Full app</summary>

<img src="docs/media/app.jpg" alt="The app with the Turbofan Jet Engine open, labels on every part, the low-pressure turbine selected and its description in the side panel, and the model bar along the bottom">

</details>

## Camera privacy

**Camera video never leaves the device.** Hand tracking runs in the browser, and the security headers block connections to other servers. This applies to [holohand-earth.vercel.app](https://holohand-earth.vercel.app), built from this repository.

| Guarantee | How it is enforced |
|---|---|
| **Camera frames are never uploaded** | Frames go from the camera straight to MediaPipe running in the page. No code records, encodes, saves or sends them. A Content-Security-Policy (`connect-src 'self'`, `img-src 'self'`, `form-action 'none'`) makes the browser refuse any connection, form or image request to another server, even if a library tried. |
| **Nothing is stored** | No cookies, local storage, IndexedDB, recordings or screenshots. Closing the tab ends camera access and leaves nothing behind. |
| **No third-party code, trackers or analytics** | The app, the MediaPipe engine and the hand model are all served from this site. There are no CDNs, fonts, ads or analytics, and the policy (`default-src 'self'`) blocks loading anything from elsewhere. |
| **Camera only, never the microphone** | The app asks for video with `audio: false`, and a Permissions-Policy blocks the microphone, location, screen capture, USB, Bluetooth and other device access. |
| **Other users cannot see or affect your session** | There is no server, account, database or shared state. Every visitor runs their own copy in their own browser, and nothing anyone does is sent anywhere or shown to anyone else. The only URL option read is `?debug`, and nothing from the URL is displayed. |
| **The page cannot be hijacked by another site** | `frame-ancestors 'none'` and `X-Frame-Options: DENY` stop other sites embedding it to trick you into allowing the camera. HTTPS is enforced (HSTS). |

**Verification.** On the live site, an upload to an outside server, an outside image request and a WebSocket connection were attempted from inside the page. The browser blocked all three. The guided test was then run three times with a webcam. In more than a minute of camera use each time, the page contacted only `holohand-earth.vercel.app` (6 requests, all for its own files at start-up) and stored nothing. The headers are in [`vercel.json`](vercel.json), and the requests are visible in the browser's developer tools (F12, Network tab).

**Limits.**

- The host (Vercel) receives standard request details, such as IP address and browser type, when the page files load. It receives no camera data.
- Malware or a malicious browser extension on the device can read what the browser shows.
- A fork or copy hosted elsewhere may have different code or headers.
- The camera stays on while the tab is open.

## Implementation

<details>
<summary>Code changes in this fork</summary>

| File | Change |
|---|---|
| `src/gestureEngine.js` | Hands followed by position in the image instead of MediaPipe's unreliable Left/Right label; finger shape measured on MediaPipe's 3D `worldLandmarks`; each finger keeps its last state between an up and a down threshold; pinch needs a tighter gap and 4 frames; point also counts when the index clearly outreaches the other fingers; thresholds are named constants |
| `src/handTracking.js` | Also returns the 3D landmarks; loads only the self-hosted engine and model (the CDN fallback was removed) |
| `vercel.json` | New: Content-Security-Policy, Permissions-Policy and other security headers |
| `src/scene.js` | Sticky selection (`chooseSticky`); clear error if a model has more parts than the shader supports (24) |
| `src/main.js` | Pinch grabs the part aimed at in the last 2 s, otherwise the locked part; part name at the fingertip; peace switches once per sign and only when the hand is held still; two-hand zoom waits 0.25 s and the hand already in control keeps it; `?debug` hook |
| `src/debugTest.js` | New: the guided test mode |
| `scripts/gesture-selftest.mjs` | New: offline checks for `npm test` |
| `src/models/earth.js` | New: the Earth's Interior model |
| `index.html` | Hints now say "Point up" and "Pinch grabs the highlighted part" |

</details>

<details>
<summary>Status and source of each value</summary>

| Part | Status | Source |
|---|---|---|
| Hand landmarks (2D and 3D) | Model output | MediaPipe Hand Landmarker (Zhang et al., 2020) |
| Gesture recognition percentages | Measured live, one person and setup | this fork's `?debug` test |
| Finger measurements for point and pinch | Measured live | this fork |
| 8 px fingertip wobble in the selection test | **Assumed** | this fork |
| Pass marks for the test mode | Chosen for this project | this fork |
| Layer depths | Reported | Dziewonski and Anderson (1981) |
| Crust thickness ranges | Reported, typical ranges | general geophysics references |
| Crust thickness as drawn | **Display choice** (about 6× real) | this fork |
| Inner-core temperature range | Reported, estimates vary | Anzellini et al. (2013) |
| Water in the transition zone | Reported ("may hold") | Pearson et al. (2014) |

</details>

<details>
<summary>Built with</summary>

- **Web:** Three.js 0.170 point clouds with a custom shader, MediaPipe Tasks Vision 0.10.14 Hand Landmarker (WASM, GPU with CPU fallback), plain JavaScript, Vite 5.4.
- **Security:** static hosting on Vercel with a strict Content-Security-Policy and Permissions-Policy; no server, storage or third-party requests.
- **Testing:** Node for the offline checks; the in-app `?debug` test for live runs.
- **README media:** recorded with Playwright (headless Chromium) and converted with ffmpeg; `scripts/readme-figure.mjs` draws the recognition chart.

</details>

<details>
<summary><b>Run it, test it, add a model</b></summary>

### Run

Needs Node.js 18+ and Chrome or Edge.

```bash
npm install
npm run dev      # open the URL Vite prints and click Start camera
npm test         # offline gesture and selection checks
```

Add `?debug` to the URL for the guided live test. The camera only works on `http://localhost` or `https`. The MediaPipe WASM engine and hand model are committed in `public/` and served by the site itself; the app never loads code or models from other sites.

### Tips

- Even light and a plain background improve tracking. The best distance is 40–80 cm, with the palm facing the camera.
- The hand should open and close slowly.

### Code layout

| Path | Role |
|---|---|
| `src/main.js` | app loop, hand overlay, gesture to action, labels, UI |
| `src/handTracking.js` | MediaPipe wrapper (2 hands, self-hosted files only, GPU then CPU) |
| `src/gestureEngine.js` | landmarks to gesture, openness, smoothed palm, fingertip and pinch, wrist roll |
| `src/scene.js` | Three.js point-cloud renderer: explode, scatter transition, picking, part dragging |
| `src/models/` | `shapes.js` (point sampling) and the jet, radial, car, brain and earth models |
| `src/debugTest.js`, `scripts/gesture-selftest.mjs` | live and offline tests |

To add a model, write a `build()` that returns parts (`P(name, description, color, [I(cloud, explodeDirection)])`), keep it to 24 parts or fewer, and register it in `src/models/index.js`.

### Limitations

- Thresholds were tuned on one person's hand, camera and lighting.
- On the closed Earth globe, the crust overlaps the inner layers when you point.
- On narrow windows, some part labels can sit behind the side panel.

</details>

## References

<details>
<summary><b>Papers, data and software</b></summary>

- Anzellini, S., Dewaele, A., Mezouar, M., Loubeyre, P. and Morard, G. (2013) 'Melting of iron at Earth's inner core boundary based on fast X-ray diffraction', *Science*, 340(6131), pp. 464–466. doi:10.1126/science.1233485.
- Dziewonski, A.M. and Anderson, D.L. (1981) 'Preliminary reference Earth model', *Physics of the Earth and Planetary Interiors*, 25(4), pp. 297–356. doi:10.1016/0031-9201(81)90046-7.
- Khan, T. (2026) *HoloHand-Gesture-Agent-3D*. GitHub repository, MIT licence. Available at: https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D.
- Pearson, D.G., Brenker, F.E., Nestola, F. et al. (2014) 'Hydrous mantle transition zone indicated by ringwoodite included within diamond', *Nature*, 507, pp. 221–224. doi:10.1038/nature13080.
- Zhang, F., Bazarevsky, V., Vakunov, A., Tkachenka, A., Sung, G., Chang, C.-L. and Grundmann, M. (2020) 'MediaPipe Hands: on-device real-time hand tracking', *arXiv* preprint 2006.10214.

</details>

## Credit and licence

Original project: [tubakhxn/HoloHand-Gesture-Agent-3D](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D) by Tuba Khan, MIT licence. The original copyright notice is kept in [LICENSE](LICENSE). The testing, fixes, test mode and Earth's Interior model in this fork are by Ibaad Sidik, under the same MIT licence. The animations and images in `docs/media/` are screen recordings and charts of this project.
