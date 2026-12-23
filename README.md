# Secure Authentication System

Signup, login and logout using Node.js, Express and MongoDB.

## Run
1. Install Node.js 20.6 or newer and MongoDB Community Server (or create a free MongoDB Atlas cluster).
2. `npm install`
3. Copy `.env.example` to `.env` and set `SESSION_SECRET` (and `MONGO_URI` for Atlas).
4. `npm start`, then open http://localhost:3000

## Protections
| Risk | Protection |
|---|---|
| Stolen database | bcrypt hashes, cost 12 |
| Brute force | 5 failed logins per IP per 15 minutes |
| NoSQL injection | Only string inputs accepted |
| XSS | textContent output, Content-Security-Policy, HttpOnly cookie |
| Session fixation | New session ID at login |
| CSRF | SameSite=Strict cookie |

## Limits
No multi-factor authentication or email verification. The rate limit is per IP and resets on restart.
Deployment needs HTTPS and `NODE_ENV=production` (behind a proxy, also set Express `trust proxy`).
