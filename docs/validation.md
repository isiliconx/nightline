# Nightline validation

Nightline was rendered and inspected from the section, street, main platform, and lower-line cameras. The first framing hid part of the deepest layer; the revised opening view reveals both trains, the turnstiles, and the exposed cut. The revision also moved the main train closer to the open face and aligned escalator riders with the treads.

## Checks on the final build

Tested in headless Chromium 131 with SwiftShader. The phone-size test uses browser touch emulation at 430 × 880, not a physical handset.

| Check | Observed result |
| :--- | :--- |
| Source archive and launcher | A clean extraction rebuilt the same standalone HTML. The local server returned byte-for-byte identical HTML. |
| Offline browser | Zero HTTP(S) requests and zero browser errors. |
| Loop boundary | Pixels at 0 and 48 seconds matched in the same renderer. |
| Train cycle | The main train moved in, stopped with doors fully open, closed its doors, and departed. Both lines reached the closed and fully open door states. |
| Surface lanes | Same-lane vehicles kept at least 1.16 m of clearance in the sampled motion, with timed signal changes. |
| Crowd and vertical circulation | 136 procedural routes, 9 stair routes, 4 moving escalators and 7 animated gates; sampled frames reached 94 people and 9 simultaneous riders. |
| Desktop controls | 360° drag, wheel zoom, reset, and an idle orbit restart all passed. |
| Touch and accessibility | One-finger drag, pinch zoom, a viewport without horizontal overflow, and reduced-motion startup all passed. |

Machine-readable results, including the matching rendered-frame hash, are in [validation.json](validation.json).

## Re-run

The viewer needs only a WebGL browser. The optional browser regression tests also need Python, Playwright and its Chromium browser:

~~~sh
node nightline.mjs --build
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
~~~

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to reuse a compatible Chromium executable. Set `NIGHTLINE_QA_OUTPUT` to a directory where the test can store section and mobile screenshots.

The stills were rendered from the final scene. For another shot, open `nightline.html?capture=1&clean=1&t=17.25` and use `window.nightline.seek(seconds, view)` in the browser console. Camera names: `all`, `street`, `main`, `deep`.
