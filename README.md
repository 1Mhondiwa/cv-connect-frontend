# CV-Connect Web

[![CI](https://github.com/1Mhondiwa/cv-connect-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/1Mhondiwa/cv-connect-frontend/actions/workflows/ci.yml)

The web app for CV-Connect, a platform where companies find and hire freelancers.

**[Open the live site](https://cv-connect-app.vercel.app)**

![CV-Connect services page](docs/screenshot.webp)

Part of a three-repo project: [API](https://github.com/1Mhondiwa/cv-connect-backend) · **Web** · [Mobile](https://github.com/1Mhondiwa/cv-connect-mobile)

## What it does

- **Freelancers** upload a CV, review the details extracted from it, and manage their profile and interviews
- **Companies** request talent, message freelancers, schedule interviews and manage hires
- **Admins** approve accounts, manage users and follow platform activity
- **Everyone** gets real-time messaging, plus video interviews in the browser

## Stack

React 19, Vite 7, React Router 7, Socket.io, Recharts, Vitest, Testing Library

## Run it locally

You need Node.js 20.19 or later, and a running [CV-Connect API](https://github.com/1Mhondiwa/cv-connect-backend).

```bash
git clone https://github.com/1Mhondiwa/cv-connect-frontend.git
cd cv-connect-frontend
npm install
cp .env.example .env   # point VITE_API_URL and VITE_SOCKET_URL at your API
npm run dev
```

## Tests and quality

```bash
npm test                # Vitest and Testing Library
npm run test:coverage
npm run lint            # fails on any warning
npm run build
```

A pre-commit hook lints staged files, and CI runs on every push and pull request to `main`.

## Learn the code

[ARCHITECTURE.md](ARCHITECTURE.md) covers the folder layout, providers, routes and role-based access.

## License

[MIT](LICENSE)
