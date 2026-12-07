<p align="center">
  <img src="media/nightline-board.svg" width="100%" alt="Nightline: A city in section. Transit diagram for the street, N Wren Street line, and C Union line.">
</p>

<p align="center">
  <a href="https://isiliconx.github.io/nightline/"><strong>Ride Nightline live</strong></a> ·
  <a href="nightline.html"><strong>Offline viewer</strong></a> ·
  <a href="Nightline-source.zip"><strong>Download source ZIP</strong></a> ·
  <a href="#first-departure"><strong>Run locally</strong></a> ·
  <a href="docs/validation.md"><strong>Validation</strong></a>
</p>

<img src="media/nightline-preview.jpg" width="100%" alt="Nighttime cutaway of a city block: street lights on wet pavement, a cool-lit fare hall, and two subway lines crossing at different depths.">

## Four levels, one city block

Above ground, taxis and buses queue at the lights outside the Blue Hour diner. Below, riders pass the fare gates, take the moving escalators, and change trains at Wren Street. The whole scene repeats on a **48-second clock**. The camera is independent of that clock, so you can stay with a train or follow a passenger instead of waiting for a cut.

| Level | Look for |
| :--- | :--- |
| **Street** | Wet asphalt reflecting shop windows, crosswalks timed to the signals, and the two subway entrances. |
| **Concourse** | Riders tapping through the turnstiles, moving treads, and service pipes exposed along the cut. |
| **N · Wren Street** | A three-car train braking into the station, opening its doors for the platform exchange, and pulling back into the tunnel. |
| **C · Union Line** | A second train at right angles to the first, its headlights catching the tunnel lip beneath the platform. |

<table>
  <tr>
    <td width="33%"><img src="media/street.jpg" alt="Wet intersection with shoppers, taxis, and a night bus."><br><strong>Street</strong></td>
    <td width="33%"><img src="media/platform.jpg" alt="Passengers on two escalators and a train standing with its doors open."><br><strong>N · Wren Street</strong></td>
    <td width="33%"><img src="media/lower-line.jpg" alt="The lower train's headlights are visible through a circular tunnel portal."><br><strong>C · Union Line</strong></td>
  </tr>
</table>

## First departure

**Offline, no installation:** Open [nightline.html](nightline.html), use GitHub’s **Download raw file** button, then open the downloaded file in a WebGL-enabled browser. GitHub’s file viewer shows the source; the downloaded HTML runs the scene.

**Editable project:** Clone the repo or extract [Nightline-source.zip](Nightline-source.zip). With Node.js 18 or later, run this from the project directory:

~~~sh
node nightline.mjs --open
~~~

The launcher rebuilds the standalone HTML and opens a local address. No npm install, internet connection, or API key is needed. Run `node nightline.mjs --build` to regenerate the HTML without opening a server.

| Input | What it does |
| :--- | :--- |
| **Drag** or **one-finger drag** | Orbit the scene through a full 360°. |
| **Scroll** or **pinch** | Zoom in and out. |
| **Section / Street / Platform / Lower line** | Jump to a camera view, then keep exploring. |
| **Arrow keys / + / − / Home / Space** | Orbit / zoom / reset / pause. |

The slow orbit resumes after about four seconds without input. Reduced-motion mode starts paused. For a lighter render on a slow device, add `?quality=light` to the viewer URL.

## How it was made

The source builds the city from geometry and seeded Canvas textures: storefront lettering, masonry, soil bands, rail vehicles, and the individual parts of the crowds. The wet road uses a clipped planar reflection, and the lighting mixes amber street lamps with cooler underground fixtures. The project includes its [pinned Three.js renderer and MIT notice](vendor/THREE-LICENSE.txt) and uses **no downloaded images or 3D models**. The pictures above are renders of the scene itself.

- [Scene sources](src/): city, geology, rail infrastructure, traffic, people, lighting, and camera.
- [Launcher and HTML build](nightline.mjs): generates the one-file viewer.
- [Browser tests](tests/browser.py) and [validation results](docs/validation.md): repeatability, the loop boundary, desktop inputs, and phone-size touch emulation.
