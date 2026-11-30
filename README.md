# Living ASCII Portrait

A small interactive website that turns a photograph into a moving portrait made from text characters, with background music. It is designed as a personal digital surprise that someone can open through a link.

**ASCII art** means using characters such as `.`, `:`, `*`, `#`, and `@` to represent the light and dark parts of an image. From a distance, those characters form a recognizable photograph. Up close, you can see the individual symbols.

This version uses a landscape photo with two faces and includes four animated eye regions. The soundtrack is loaded from `earrings.mp3`. The browser draws the artwork and runs the animations; there is no database, account system, or application server.

Repository: [Mihirmau/Ascii-portrait](https://github.com/Mihirmau/Ascii-portrait)

## What visitors see

1. Characters fall into place and gradually reveal the photograph.
2. The completed portrait pauses briefly, then moves into a closer view that keeps both faces visible.
3. Small movements animate the hair, eyes, and portrait. Moving or clicking the pointer creates displacement and ripple effects.
4. The page attempts to play the soundtrack at 50% volume and loops it. If the browser blocks sound, the visitor taps **Play music**.

The current page begins the portrait reveal immediately. It does not yet have a separate welcome screen or an "Open your surprise" button.

## How it works

There are two separate stages: preparing the picture and displaying it.

```text
portrait.jpeg
     |
     | tools/build_portrait_data.py (run only when regenerating the portrait)
     v
portrait-data.js
     |
     | index.html loads the data and wallpaper.js
     v
Animated text characters drawn on an HTML canvas

earrings.mp3
     |
     | music.js loads it into the browser's audio player
     v
Background music with play/pause, volume, seeking, and looping
```

### 1. Turning the photograph into character data

The optional Python script uses Pillow to read the photograph and NumPy to process its brightness. For the current image, it:

- Uses the full **1024 x 683** photo without cropping or stretching it.
- Divides it into a **220-column x 110-row** grid.
- Measures brightness in each cell and chooses a character from a density ramp.
- Drops very dark cells and tones down the background so the faces stand out.
- Assigns regions such as face, hair, hand, body, background, and eyes.
- Writes the result to `portrait-data.js` as `window.PORTRAIT_DATA`.

The current output contains **20,630 cells**. Each cell stores its grid position, character index, brightness, region, and animation metadata. The data also contains eye positions, a focus point, and camera framing settings.

**The landmarks are manually calibrated for this particular photograph.** This project does not automatically detect faces or turn any uploaded photo into an accurately animated portrait. The four eye regions and face/hair outlines must be updated when the image changes.

### 2. Drawing and animating the portrait

`wallpaper.js` reads the generated data and draws the characters on the full-screen `<canvas>` in `index.html`. It uses `requestAnimationFrame` to keep updating the picture, with typed arrays to hold per-character positions and animation state.

| Time after opening | What happens |
| --- | --- |
| 0-5 seconds | Characters materialize from top to bottom. |
| 5-7 seconds | The full portrait remains in view. |
| 7-10.4 seconds | The camera moves smoothly toward the faces. |
| After 10.4 seconds | Hair movement, blinking, gaze shifts, breathing, and pointer interactions continue. |

The eye effects adjust character brightness to suggest eyelids and gaze movement. Hair regions move in gentle waves. These are visual approximations created by code, not video frames or AI-generated facial animation. Both pairs of eyes currently share the same blink timing.

The canvas resizes to the screen and preserves the photograph's proportions. A tall phone screen can have black space above and below the landscape portrait.

### 3. Playing the music

`music.js` loads `./earrings.mp3` automatically. The audio is a normal browser `<audio>` element, independent of the canvas animation.

- **Play music** starts or resumes the track when autoplay is blocked or the music is paused.
- **Music** opens the controls.
- The native player supports play/pause, seeking, and volume. The audio loops.
- **Close music** pauses playback and hides the panel.
- **Choose audio file** lets someone try a different local audio file. That file stays on their device and is not uploaded.
- The selected local file is forgotten when the page reloads; the bundled `earrings.mp3` loads again.

Browsers decide whether audible autoplay is permitted. The page attempts it and handles rejection; it cannot guarantee sound without a tap. See [MDN's autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

The panel also links to [Earrings by Malcolm Todd on YouTube](https://www.youtube.com/watch?v=a4tdS3IB294). Playback in the page uses the MP3, not a YouTube embed.

## Files in this project

| File | Purpose | Needed by the deployed webpage? |
| --- | --- | --- |
| `index.html` | Canvas, music controls, and script loading order | Yes |
| `styles.css` | Full-screen layout and responsive music panel | Yes |
| `wallpaper.js` | Rendering, camera movement, eyes, hair, and pointer effects | Yes |
| `portrait-data.js` | Generated character data for the current photo | Yes |
| `music.js` | Automatic soundtrack loading and playback controls | Yes |
| `earrings.mp3` | Soundtrack supplied for this version | Yes |
| `portrait.jpeg` | Original photo used by the converter | No |
| `tools/build_portrait_data.py` | Python converter and photo-specific landmarks | No |
| `tools/build-site.mjs` | Copies the six website files into `dist/` for deployment | Build only |
| `vercel.json` | Vercel build and output configuration | Deployment only |
| `.gitignore` | Keeps generated previews, build output, and local state out of Git | No |
| `.vercelignore` | Excludes development files from Vercel CLI uploads | No |

`tools/preview/` contains local diagnostic images and browser screenshots. It is generated, ignored by Git, and excluded from deployment. `dist/` is also generated rather than committed.

## Run locally

### With VS Code

1. Open the project folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Tap **Play music** if sound does not start automatically.

### With Python's local server

From the project folder:

```sh
python -m http.server 8000
```

Open `http://localhost:8000`. Press `Ctrl+C` in the terminal to stop the server.

You can also open `index.html` directly in a browser for a quick local preview. No npm installation is required to run the page. Python is optional unless you use its server or regenerate the portrait.

## Change the photograph

1. Save the replacement photo as `portrait.jpeg`.
2. Update the image dimensions, grid settings, face/hair/hand polygons, eye definitions, and focus point in `tools/build_portrait_data.py`.
3. Adjust the generated framing values if the composition needs a different close-up.
4. Install the converter dependencies and regenerate the data:

```sh
python -m pip install Pillow numpy
python tools/build_portrait_data.py --preview-dir tools/preview
```

5. Inspect `tools/preview/landmarks.png` and `tools/preview/ascii-preview.png`, then refresh the webpage.

**Replacing `portrait.jpeg` alone does not change the visible portrait.** The webpage reads `portrait-data.js`, not the JPEG. The current script deliberately rejects dimensions other than 1024 x 683 until its map is changed, to avoid silently applying the wrong landmarks.

## Change the soundtrack

Replace `earrings.mp3` with a real MP3 file of the same name. Renaming an MP4 extension does not convert it to MP3. If you choose a different filename, update the `audio.src` path at the bottom of `music.js`.

For a different song, update the displayed title and artist in `index.html`, the default label in `music.js`, and the external listening link too.

Include the MP3 in the repository/deployment so visitors do not need to choose their own file. A file chosen through the music panel is only a local preview; it does not become part of the hosted website.

## Deploy on Vercel

The website is static. Vercel runs a small dependency-free Node script to copy its assets; it does not run the Python converter or an application server.

### Prepare and check the deployment files

With Node.js installed, run:

```sh
node --check wallpaper.js
node --check music.js
node tools/build-site.mjs
```

The last command creates `dist/` with exactly the six runtime files listed above. It fails if a required file is missing or empty, or if unrelated files are already in that output directory. The original JPEG, converter, README, and screenshots are not served by the deployed site.

To preview this exact output:

```sh
python -m http.server 8000 --directory dist
```

### Deploy from GitHub

1. Push the project to [Mihirmau/Ascii-portrait](https://github.com/Mihirmau/Ascii-portrait), including the generated data and MP3.
2. In Vercel, choose **Add New > Project** and import that repository. Your Vercel account must have access to it.
3. Use the project root as the Root Directory and **Other** as the Framework Preset.
4. Keep the settings provided by `vercel.json`:

| Setting | Value |
| --- | --- |
| Build Command | `node tools/build-site.mjs` |
| Output Directory | `dist` |
| Install Command | Empty; no packages to install |

5. Deploy, open the resulting URL, and test the portrait and sound on a phone.
6. Share the URL with the recipient. Later pushes to the connected production branch can trigger new deployments.

The packaging settings above replace the earlier approach of serving the entire repository root. They work for both Git-based deployments and CLI deployments. See [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json).

### Alternative: deploy without a GitHub repository

Vercel also supports deploying this local folder through its CLI:

```sh
npx vercel login
npx vercel --prod
```

Follow the prompts to choose the intended account and project. GitHub is useful for version history and automatic redeployment, but is not required for a CLI deployment. See [Vercel CLI deployment](https://vercel.com/docs/cli/deploy).

## Troubleshooting

| Problem | What to check |
| --- | --- |
| The old portrait still appears | Regenerate `portrait-data.js`, then hard-refresh with `Ctrl+F5`. |
| Eyes or hair move in the wrong place | Recalibrate the photo-specific regions in the Python converter. |
| No music on first opening | Tap **Play music**. The browser may have blocked autoplay. |
| The song is unavailable | Check the exact lowercase filename `earrings.mp3` and include it in the deployment. |
| Music disappears after refreshing | Files chosen through the picker are temporary; use the bundled MP3 for persistent playback. |
| Blank canvas | Check that `portrait-data.js` loads before `wallpaper.js` and inspect the browser console. |
| Vercel shows old or missing assets | Use the current `vercel.json`, confirm the build succeeds, and redeploy the intended commit. |

## Privacy, credits, and license

The webpage has no backend upload service. However, any portrait data and music served by a public deployment can be downloaded by visitors. A private GitHub repository does not by itself make a deployed website private.

This project adapts an existing Living ASCII Portrait codebase. No license file was supplied with the original workspace, so this repository does not claim a new open-source license for that code. The photograph and music retain their respective owners' rights; use media you have permission to share when publishing or redistributing this project.
