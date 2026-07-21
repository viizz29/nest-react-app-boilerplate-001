# Nest + React App Boilerplate — Frontend

React frontend boilerplate with authentication, layout system, i18n, and testing setup. Designed to pair with a NestJS backend.

## Stack

- React 19 + TypeScript
- Vite
- Material UI 7
- Tailwind CSS
- React Router 7
- TanStack Query
- Axios
- Formik + Yup
- i18next (English + Hindi)
- Socket.IO client
- Vitest + Testing Library
- MSW (mock service worker)

## Getting Started

### Install dependencies

```bash
npm ci
```

### Start the app

```bash
npm run dev
```

Vite serves the app at `http://localhost:5173`.

### Build for production

```bash
npm run build
```

## Scripts

```bash
npm run dev        # start dev server
npm run build      # type-check and build
npm run preview    # preview production build
npm run lint       # lint with eslint
npm test           # run tests with vitest
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
VITE_APP_NAME=App
VITE_MOCK_API_ON=false
VITE_BACKEND_SERVER=http://localhost:3000
VITE_API_BASE_URL=/api
VITE_SOCKETIO_ENABLED=false
VITE_SOCKETIO_ENDPOINT=/ws
```

| Variable | Description |
|---|---|
| `VITE_APP_NAME` | App display name |
| `VITE_MOCK_API_ON` | Set `true` to use MSW mocked APIs |
| `VITE_BACKEND_SERVER` | NestJS backend URL |
| `VITE_API_BASE_URL` | API path prefix (e.g. `/api`) |
| `VITE_SOCKETIO_ENABLED` | Enable Socket.IO connection |
| `VITE_SOCKETIO_ENDPOINT` | Socket.IO path |

## Folder Structure

```text
src/
├── api/                 # axios client and API wrappers
├── assets/              # images and icons
├── components/          # shared UI components
│   ├── data-display/    # tables, stat cards, empty/loading states
│   ├── forms/           # dynamic form components
│   ├── layouts/         # sidebar, header, page wrappers
│   ├── modals/          # alert, confirmation, generic modals
│   └── navigation/      # breadcrumbs, language switcher
├── context/             # auth provider and hooks
├── i18n/                # i18next config (en, hi)
├── mocks/               # MSW mock handlers
├── pages/               # route-level screens
│   ├── auth/            # login, register, password reset, email verify
│   ├── dashboard/       # dashboard page
│   ├── misc/            # 404 page
│   └── profile/         # profile page
├── providers/           # localStorage, socket providers
├── routes/              # React Router definitions
├── services/            # socket service
├── theme/               # MUI theme and dark/light mode context
└── utils/               # date, navigation, timezone helpers
```

## Routing

Routes are defined in `src/routes/app-routes.tsx`.

### Public routes

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/verify-email`
- `/resend-verification`

### Protected routes

- `/` — Dashboard
- `/profile` — Profile

Protected pages use a `PrivateRoute` wrapper that redirects unauthenticated users to `/login`. Authenticated users visiting public routes are redirected to `/`.

## Architecture

The app entry point is `src/main.tsx`, which wraps the component tree with:

- `QueryClientProvider` — server state (TanStack Query)
- `LocalStorageProvider` — typed localStorage access
- `AuthProvider` — JWT auth context
- `SocketProvider` — Socket.IO connection
- `BrowserRouter` — routing
- `ThemeContext.Provider` — dark/light mode
- `ThemeProviderWrapper` — MUI theme
- `LocalizationProvider` — dayjs date pickers

## Auth Flow

Authentication is handled in `src/context/auth-provider.tsx`:

- Persists JWT and user profile in storage
- Decodes JWT payloads
- Hydrates auth state on app load
- Redirects to login on token expiry

The shared Axios client (`src/api/client.ts`) attaches the JWT token to requests and handles `401` responses.

## i18n

Translations are configured in `src/i18n/config.ts` with support for:

- **English** (`en`) — default/fallback
- **Hindi** (`hi`)

Use the `useTranslation` hook and `t()` function to access translations in components.

## Testing

Tests are written with Vitest and React Testing Library. MSW provides API mocking.

```bash
npm test
```

## Docker

The frontend includes a `Dockerfile` and `nginx.conf` for containerized builds:

1. Builds the Vite app
2. Copies the output into an Nginx image
3. Serves static files from Nginx
