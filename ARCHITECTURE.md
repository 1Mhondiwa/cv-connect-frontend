# Architecture

How the web app is put together, and where to look when you want to change something.

## Folders

```
src/
├── main.jsx        starts the app
├── App.jsx         providers and routes
├── pages/          one file per address; they only arrange features
├── features/       one folder per part of the product
│   ├── account/    passwords, pictures, company details, overviews, demo sign-in
│   ├── admin/      staff screens, analytics charts and the system report
│   ├── calls/      the video call
│   ├── hiring/     hiring someone, contracts and signed copies
│   ├── interviews/ booking, answering, feedback
│   ├── messages/   live conversations
│   ├── profile/    a freelancer's profile and CV
│   └── requests/   asking for freelancers and recommending them
├── components/
│   ├── ui/         buttons, cards, fields, dialogs, tables: no knowledge of the product
│   └── layout/     the dashboard frame, the public frame, route protection
├── contexts/       who is signed in
└── lib/            API client, cached reads, live connection, formatting, forms
tests/              mirrors src/
```

Dependencies point one way: `pages` → `features` → `components` and `lib`. A component in `ui/` never calls the API.

## One look for every role

Freelancers, companies, staff and administrators all use `DashboardLayout` and the components in `components/ui`. Colours, spacing and corners are variables at the top of `ui.css`. Each colour holds a light and a dark value through `light-dark()`, so the site follows the device, and a part such as the orange hero can keep one of them with `color-scheme`. To add a screen, add an item to the `SECTIONS` list in its dashboard page and a panel with the same id.

The open tab is kept in the address (`?tab=interviews`), so Back, Refresh and shared links work.

## Reading and changing data

- `useApi(path)` reads from the API through [TanStack Query](https://tanstack.com/query). The path is the cache key, so screens that need the same thing share one request.
- `QueryView` shows the loading, error and empty states, and the content once there is any.
- After a change, `refresh(client, path)` marks answers as out of date, and the ones on screen are fetched again.
- `useForm` holds a form's values, blocks a second submit, and shows why something was refused.

## Live updates

`lib/realtime.js` keeps one Socket.io connection for the whole app, signed in with the same token as the API. Features listen with `onLive({ event: handler })`, which returns a function that stops listening. They also listen to `connect`, to catch up on anything that happened while the connection was down.

## Video calls

`features/calls/videoCall.js` is a one-to-one WebRTC call with no React in it. The server only introduces the two people; video and sound then travel directly between their browsers. Every offer starts a fresh connection, so joining late, dropping out and coming back all take the same path. `VideoCall.jsx` is the screen around it.

## Signing in and roles

`AuthContext` holds the person signed in. `ProtectedRoute` sends people to their own dashboard when they open somebody else's. That is a convenience, not security: the API checks the role on every request.

Signing out clears the session, the cached data and the live connection, so nothing is left for the next person on the device.

## Living on a free host

The live API runs on Vercel, which ends every live connection after five minutes and counts how long the server stays up. So the website treats a dropped connection as normal: it connects again and reloads what it missed, and a video call goes on because it never passes through the server. A tab nobody has touched for ten minutes lets go of its connection until the next touch.

## Tests

Tests use the real components with a stand-in API (`tests/helpers.jsx`), and find things the way people do: by label, role and text. The live connection and WebRTC are replaced by small stand-ins, so messages, typing and calls are tested without a network.
