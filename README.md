# Vacuum Game

A browser game about programming a robot vacuum. Design and technical documentation is in [doc/](doc/README.md).

## Setup

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Commands

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Start the development server                       |
| `npm test`             | Run the tests once                                 |
| `npm run lint`         | Check code rules, folder boundaries, formatting    |
| `npm run format`       | Fix formatting                                     |
| `npm run build`        | Check types and build into `dist/`                 |
| `npm run test:browser` | Play the built game in Edge or Chrome; build first |
| `npm run check`        | All of the above except formatting, as CI does     |
