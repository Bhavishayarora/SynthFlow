# Synth Flow

**Don’t just watch your music. Grab it.**

Synth Flow is a browser-based audio visualizer built like a piece of vintage studio hardware. Drag an EQ fader and you **hear** the change and **see** the visuals reshape at the same moment.

## Why Synth Flow

Most visualizers only react. Synth Flow lets you play.

### Visual EQ you can touch
Eight faders, 60 Hz to 16 kHz, wired to a real filter chain. Boost the bass and the sound gets heavier while the canvas answers.

### The Synesthesia Engine
Load a track and an on-device AI model (YAMNet) listens to it, scores it across 11 genres and picks a matching look: synthwave horizons, aurora ribbons, analog rings, lightning arcs or harmonic mandalas. Disagree with it? Pick the genre yourself.

### Your audio stays yours
Genre detection runs in your browser. Your tracks and microphone audio are not uploaded for analysis.

## What’s on the faceplate

- **Play anything:** local files, a Google Drive folder as a queue, or your live microphone
- **Shape the picture:** 4 visual modes, 5 color palettes, and sliders for motion, complexity, brightness, scale and trail
- **Tune the reaction:** separate bass, mid, high and sensitivity controls
- **Flip the effects:** glow, blur, particles, mirror and depth
- **Feel like hardware:** VU meter, volume knob, full-track waveform with click-to-seek
- **Save and share:** 4 built-in presets, your own custom ones, and a share link that restores the whole setup
- **Choose your output:** 720p to 1440p render scale, 30 or 60 FPS

## Try it in two minutes

You need **Node.js 22.13 or newer**.

```bash
npm install
npm run dev
```

Open the local address Vite prints, load a song and drag a fader.

For saved presets and share links, start the preset server in a second terminal:

```bash
cd server
npm install
npm start
```

Without the server, custom presets are saved in your browser, but share links are unavailable.

### Google Drive queue (optional)

Create `.env.local` in the project root:

```env
VITE_GDRIVE_API_KEY=your_api_key
VITE_GDRIVE_FOLDER_ID=your_public_folder_id
```

The folder must be shared so that anyone with the link can view it. You can also enter both values in the app.

> Vite builds these values into the public JavaScript. Use a key restricted to the Drive API and your own domain.

## Under the hood

| Layer | Tech |
| --- | --- |
| Interface | React 19, Vite, Tailwind CSS 4 |
| Audio | Web Audio API, custom radix-2 FFT |
| Visuals | Canvas 2D |
| AI | TensorFlow.js with YAMNet |
| Presets | Node.js, Express, SQLite |

An internet connection is needed to download the AI model.
