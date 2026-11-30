# Cyber Escape — DIGITAL IQ 2026

A browser-based 3D endless runner built for Computer Literacy Day.

## Play
Open **[index.html](./index.html)** through a static web host (GitHub Pages / Cloudflare Pages) or a local static server.

- **A / D** or **← / →**: change lanes
- **Space / ↑**: jump over firewall beams
- **S / ↓**: slide under malware barriers
- **P**: pause / resume
- Mobile: use the on-screen controls or swipe

## Game loop
Avoid viruses and malware, collect glowing data cores (+100), and keep the system alive through three integrity points. Speed increases as the run continues. Best score is saved in the browser with localStorage.

## Stack
- Three.js 0.160 (loaded as an ES module from jsDelivr)
- Vanilla HTML, CSS and JavaScript
- No build step or backend required

## Run locally
Because the game uses JavaScript modules, serve this folder over HTTP instead of opening the file directly:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Event
IT Club · Department of Computer Science  
Mary Matha Arts & Science College, Wayanad  
DIGITAL IQ 2026 — Computer Literacy Day
