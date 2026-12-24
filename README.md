# 🔐 Secure Authentication System

A login system built with Node.js, Express and MongoDB, designed to defend against common attacks on user accounts.

## ✨ Features
- Signup, login and logout with server-side sessions
- Password hashing with **bcrypt**
- **Rate limiting** to slow brute-force attacks
- Live **password strength checker**, re-checked on the server
- **Two-factor authentication** (TOTP) with Google or Microsoft Authenticator

## 🛡️ Security Measures
| Threat | Defence |
|---|---|
| Stolen database | bcrypt hashes (cost 12) |
| Password guessing | 5 failed logins per IP in 15 minutes |
| Weak passwords | Strength rules and common-password blocking |
| Stolen password | Optional 2FA; each code works once at login |
| NoSQL injection | Email and password must be plain strings |
| XSS | Safe text output, Content Security Policy, HttpOnly cookie |
| Session fixation | New session ID at login |
| CSRF | SameSite=Strict cookie |

## 🧰 Tech Stack
JavaScript · Node.js · Express · MongoDB · Mongoose · bcrypt · HTML · CSS

## 🚀 Getting Started
**Requirements:** Node.js 20.19 or newer, and MongoDB (local or Atlas)

```bash
git clone https://github.com/devimounikadasari/Secure-Authentication-System.git
cd Secure-Authentication-System
npm install
cp .env.example .env    # then set SESSION_SECRET
npm start
```

Open http://localhost:3000

## 📁 Project Structure
```
├── server.js          # Routes, sessions and security settings
├── totp.js            # Two-factor code generation and checking
├── public/
│   ├── index.html     # Login page
│   ├── app.js         # Browser logic
│   ├── strength.js    # Password strength rules
│   └── style.css      # Design
└── .env.example       # Settings template
```

## ⚠️ Limitations
This is a learning project. It has no email verification or 2FA recovery codes, and 2FA keys are stored unencrypted. The rate limit resets when the server restarts. Production use needs HTTPS.

## 👩‍💻 Author
**Dasari Devi Mounika** · [LinkedIn](https://linkedin.com/in/devimounikadasari)
---

⭐ If you find this project interesting, feel free to explore the repository.
