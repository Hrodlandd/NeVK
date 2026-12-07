# NeVK frontend

React client for the NeVK Spring Boot API.

## Requirements

- Node.js 18 or newer
- The backend running at `http://localhost:8080`

## Start

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_URL` to the backend base URL if it differs from `http://localhost:8080`.
3. From this directory run `npm install`, then `npm run dev`.
4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

Production build: `npm run build`.

The client uses Axios for API requests. JWT is stored in `localStorage` and sent
as a Bearer token. Uploaded images use `multipart/form-data`.

Private messages are stored in PostgreSQL and can be sent to any registered
user. The API provides `GET /api/messages`, `GET /api/messages/{userId}`, and
`POST /api/messages/{userId}`.

Registration and login validate email format and password length (8–72
characters; BCrypt also limits UTF-8 encoded passwords to 72 bytes). Birth
dates cannot be in the future.
