# HomeSync Web

React frontend for HomeSync — a virtual smart home dashboard. Pairs with the HomeSync API backend.

## Tech stack

- React 19 + Vite
- React Router for navigation
- axios for HTTP, with an interceptor that auto-attaches the auth token
- React Context for auth state (no Redux needed)

## Pages

- /login — Username/password sign-in
- /signup — Create a new account
- / — Dashboard: rooms, devices, LLM command bar, weather widget
- /devices/:id — Device Control: single-device detail with toggle, rename, delete
- /profile — User info and sign-out

All routes except /login and /signup are protected — unauthenticated users get redirected.

## Project structure

    homesync-web/
    ├── src/
    │   ├── api/
    │   │   └── client.js           # axios instance with token interceptor
    │   ├── context/
    │   │   └── AuthContext.jsx     # login/logout/register, persists token
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── DeviceControl.jsx
    │   │   └── Profile.jsx
    │   ├── App.jsx                 # router setup
    │   ├── main.jsx
    │   └── index.css               # dark theme base
    ├── .env.example
    ├── package.json
    └── vite.config.js

## Setup

### Prerequisites

- Node 18+
- The HomeSync API running on http://localhost:8000

### Install

    npm install

### Configure environment variables

Copy `.env.example` to `.env`:

    VITE_API_URL=http://localhost:8000

Vite requires env vars to be prefixed with VITE_ to expose them to client code.

### Run

    npm run dev

App runs at http://localhost:5173.

## How auth works

1. On login/signup/Google, the backend returns { token, user }.
2. The token is saved to localStorage under the key homesync_token.
3. AuthContext stores the user in React state.
4. The axios interceptor reads the token from localStorage and attaches it as Authorization: Token <token> to every request.
5. On reload, AuthContext re-fetches the user from /api/auth/me/ using the saved token — so the user stays logged in.

## Dynamic styling

Device cards change appearance based on their is_on state — different background color, border color, and button state. The weather widget and LLM command feedback also reflect current app state.

## Features walkthrough

- Create rooms and devices from the Dashboard forms
- Toggle a device by clicking its ON/OFF button
- Rename or delete a device by clicking "Details →" on any card
- Natural-language control — try "turn off the kitchen light", "hey can you shut off the lights please", or "i'm heading to bed". The LLM parses loose phrasing into structured commands and the backend applies them.
- Sign in with Google (on the Login page, if configured)

## Known limitations

- Styles live inline in each page file for simplicity — in a larger project I'd extract to CSS modules or a component library
- No offline support
- Form validation is minimal (relies on HTML5 required attributes and backend errors)