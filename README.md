# CV Connect Web

[![CI](https://github.com/1Mhondiwa/cv-connect-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/1Mhondiwa/cv-connect-frontend/actions/workflows/ci.yml)

The web app for CV Connect, a platform where companies find and hire freelancers.

**[Open the live site](https://cv-connect-app.vercel.app)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.webp">
  <img src="docs/screenshot.webp" alt="A company's requests in CV Connect">
</picture>

Part of a three-repo project: [API](https://github.com/1Mhondiwa/cv-connect-backend) · **Web** · [Mobile](https://github.com/1Mhondiwa/cv-connect-mobile)

**No account needed:** the sign-in page has a demo for a company and for a freelancer, filled with invented people.

## What it does

- **Visitors** can drop their own CV on the landing page and see what we read from it, without an account
- **Freelancers** upload a CV, check the details read from it, answer interview invitations, and sign contracts
- **Companies** describe the work, compare the people recommended to them, interview them and hire them
- **Staff** review companies, answer requests and recommend freelancers
- **Administrators** also see analytics and a report measured on the server
- **Everyone** gets live messages with typing and unread counts, and one-to-one video interviews with screen sharing

## How it is built

React 19, Vite 7, React Router 7, TanStack Query, Socket.io, WebRTC, Recharts, Vitest and Testing Library.

- One component library and one dashboard frame for all four roles
- Light and dark mode from one set of colours, without a line of JavaScript
- One folder per feature, each with its own tests
- Charts, dashboards and the PDF writer load only when they are needed
- Keyboard and screen reader support: native dialogs, labelled fields, a table behind every chart

[ARCHITECTURE.md](ARCHITECTURE.md) explains the structure and the decisions behind it.

## Run it locally

You need Node.js 22 or later, and a running [CV Connect API](https://github.com/1Mhondiwa/cv-connect-backend).

```bash
git clone https://github.com/1Mhondiwa/cv-connect-frontend.git
cd cv-connect-frontend
npm install
npm run dev
```

It expects the API at `http://localhost:5000`. To use another address, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Tests and quality

```bash
npm test                # Vitest and Testing Library
npm run test:coverage
npm run lint            # fails on any warning
npm run build
```

A pre-commit hook lints staged files, and CI runs on every push and pull request to `main`.

## License

[MIT](LICENSE)
