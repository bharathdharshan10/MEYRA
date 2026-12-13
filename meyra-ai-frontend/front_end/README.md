# MEYRA AI — React frontend

React + Vite + JavaScript + CSS (Tailwind tokens) + React Router DOM + Fetch API.
Converted from the Google Stitch designs; talks to your existing FastAPI backend.

## Run it

```bash
npm install
npm run dev                 # http://localhost:5173
```

Production build: `npm run build` (output in `dist/`), preview with `npm run preview`.
Requires Node 18+.
The API defaults to `http://127.0.0.1:8000`; optionally set
`VITE_API_BASE_URL` in `.env.local` to use another backend address.

## Backend connection

The frontend calls the FastAPI service at `http://127.0.0.1:8000` by default.
Set `VITE_API_BASE_URL` in a frontend `.env` file to override it. The backend
allows the Vite origins `localhost:5173` and `127.0.0.1:5173` by default;
set `FRONTEND_ORIGINS` on the backend to a comma-separated origin list to
change them.

The backend provides registration/login/current-user endpoints, authenticated
chat, conversation history and rename/delete, PDF upload and document Q&A,
and web search. User profiles, password hashes, conversations, messages, and
uploaded-document metadata are stored in SQLite. Passwords are never stored
in plaintext. A local signing key is generated in the database data directory
on first startup; set `JWT_SECRET_KEY` (at least 32 bytes) to use a managed key.

| Feature | API |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Chat | `POST /api/chat` |
| Conversations | `GET/POST /api/conversations`, `GET/PATCH/DELETE /api/conversations/:id` |
| PDF Q&A | `POST /api/rag/upload`, `POST /api/rag/query` |
| Web search | `POST /api/search/web` |

How a message is routed: a conversation with an attached PDF uses RAG; the
"Research something on the web" card turns web search on for the next message; everything else uses chat.

## Structure

```
src/
  main.jsx · App.jsx · index.css
  config/env.js                    API base URL (public config only)
  services/                        no React in here
    apiClient.js                   fetch wrapper: Bearer token, error parsing, global 401 hook
    endpoints.js                   every route in one place
    tokenStorage.js
    authService.js  chatService.js  ragService.js  searchService.js  conversationService.js
    normalizers.js
  context/AuthContext.jsx          user, token, status, login/register/logout, expiry handling
  hooks/  useChat.js  useConversations.js  useTheme.js
  utils/  jwt.js  format.js
  pages/  Login.jsx  Register.jsx  Dashboard.jsx
  components/
    Navbar.jsx  Sidebar.jsx  ProfileDropdown.jsx  ProtectedRoute.jsx  PublicRoute.jsx
    AuthLayout.jsx  FormField.jsx  Alert.jsx  Spinner.jsx  FullPageLoader.jsx  Icon.jsx  LogoMark.jsx
    chat/  WelcomeScreen  ChatComposer  Message  MarkdownContent  CodeBlock  ThinkingIndicator
```

## Auth behaviour

- Token stored in `localStorage` (`meyra-access-token`); on load it is validated with `GET /api/auth/me`.
- Unauthenticated → `/login` (and back to the original page after login). Authenticated visiting `/login` or `/register` → `/dashboard`.
- Expired tokens: the JWT `exp` is checked on load and a timer signs the user out at expiry; any `401` from a protected call clears the session and shows "Your session has expired".
- Logging out in one tab logs out the others.
- No credentials or secrets exist in the frontend code. Only `VITE_API_BASE_URL` is configurable, and everything `VITE_*` is public.

## Security note

`localStorage` tokens are readable by any XSS bug. If you later move to an httpOnly cookie issued by FastAPI, only
`tokenStorage.js` and the `Authorization` header line in `apiClient.js` need to change.
