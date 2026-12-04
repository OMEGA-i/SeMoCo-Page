# SeMoCo — project page

Project page for **SeMoCo: Semantic Motion Tokens with Body-Structured Flow Matching**
(*Decoupling Semantic and Kinematic Modeling for Text-to-Motion Generation*).

Live at <https://omega-i.github.io/SeMoCo-Page/>

- Paper: <https://arxiv.org/abs/2608.24334>
- Code: <https://github.com/OMEGA-i/SeMoCo>
- Models: <https://huggingface.co/poisonousID/SeMoCo>

## Structure

```
index.html            the page
assets/css/site.css   styles (light + dark)
assets/js/site.js     clip autoplay on scroll, BibTeX copy
assets/fonts/         self-hosted Geist, Geist Mono, Newsreader (no external requests)
assets/video/         demo film (MP4 + WebM) and poster
assets/clips/         gallery loops (MP4 + WebM) and posters
assets/figures/       figures from the paper
tools/                media build script and clip list
```

Plain static HTML, no build step. Preview locally:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

Rebuild media from the demo film:

```bash
tools/build_media.sh path/to/semoco-demo.mp4
```

GitHub Pages serves the `main` branch root.
