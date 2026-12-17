# SubSlayer

Dark-mode subscription auditing and recurring spend intelligence built with Vite, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, Zustand, and Zod.

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Type Check & Production Build

```bash
npm run lint
npm run build
```

Production assets are emitted to `dist/` using `base: './'` for static hosting compatibility.

## Deployment (GitHub Pages)

1. Push to the `main` branch.
2. In your GitHub repository settings, enable **Pages → Source: GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` runs on Node 22 (`npm install`, `npm run build`, uploads `dist/`, and publishes automatically).
