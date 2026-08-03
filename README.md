# GLACIAR — Frozen in the Future

A premium single-page studio website inspired by the cinematic, scroll-driven design language of **igloo.inc** — built as a front-end craft showcase with Three.js, GSAP, and Lenis smooth scrolling.

> Dark arctic aesthetic. Scroll-reactive WebGL shards. Editorial typography. Micro-interactions on every surface.

![glaciar](./public/og-glaciar.svg)

## ✦ Highlights

- **Realtime WebGL backdrop** — floating transmission-glass ice crystals, additive particle field, custom aurora shader, scroll-linked camera drift (Three.js)
- **Cinematic smooth scrolling** powered by Lenis, synchronized with GSAP ScrollTrigger
- **Editorial typography** — Space Grotesk display + Instrument Serif italics + Inter body
- **Custom magnetic cursor** with difference-blend ring + dot
- **Layered scroll reveals**, count-up stats, infinite marquee, and a rotating word-statement section
- **Sticky navigation** with scroll progress bar, glass-morphism blur, and fullscreen mobile menu
- **Hover-reactive project list** with mouse-following preview cards
- **Intro loader** with animated hex mark, progress bar, and percentage
- **Noise film grain overlay** and aurora glow for depth
- Fully responsive, mobile-friendly layout

## ✦ Stack

| Layer | Technology |
|---|---|
| Bundler / Dev | [Vite](https://vitejs.dev/) |
| Smooth Scroll | [Lenis](https://lenis.studiofreight.com/) |
| Animation | [GSAP](https://greensock.com/gsap/) + ScrollTrigger |
| 3D / WebGL | [Three.js](https://threejs.org/) (Physical Materials, custom aurora shader, points) |
| Fonts | Space Grotesk, Instrument Serif, Inter (Google Fonts) |

## ✦ Getting Started

```bash
npm install
npm run dev       # start dev server at http://localhost:5173
npm run build     # production build → dist/
npm run preview   # preview production build
```

## ✦ Structure

```
.
├── index.html           # Markup & content (de)
├── public/              # Static assets
├── src/
│   ├── css/style.css    # Design tokens + all styles
│   └── js/
│       ├── main.js      # Boot, scroll, reveals, interactions
│       ├── webgl.js     # Three.js scene (crystals, particles, aurora)
│       └── cursor.js    # Custom magnetic cursor
└── vite.config.js
```

## ✦ Sections

1. **Hero** — split-line gradient headline, live Berlin clock, coords, CTAs, scroll indicator
2. **Marquee** — infinite scroll of capabilities with outline text
3. **Studio** — manifesto + body copy + animated stats
4. **Selected Work** — five flagship projects with hover previews
5. **Approach** — three-phase method cards
6. **Statement** — rotating hero word (Tiefe / Präzision / Geduld / Wirkung)
7. **Contact** — mailto CTA + three offices + social links
8. **Footer** — credits + back-to-top

## ✦ Note on Inspiration

This project channels the *craft ethos* and *frozen aesthetic* of igloo.inc — monolithic 3D, scroll-driven narrative, cold palette, razor-thin grotesk type — through a fully original concept named **GLACIAR**. All copy, branding, geometry, shaders, and interactions were built from scratch.

Designed & Frozen in-house. ✦
