const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const session = require("express-session");
const connectMongo = require("connect-mongo");
const MongoStore = connectMongo.MongoStore || connectMongo.default || connectMongo;
const rateLimit = require("express-rate-limit");

const { MONGO_URI, SESSION_SECRET, PORT = 3000, NODE_ENV } = process.env;
if (!MONGO_URI || !SESSION_SECRET) {
  console.error("Set MONGO_URI and SESSION_SECRET in the .env file");
  process.exit(1);
}

const User = mongoose.model("User", new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));

const app = express();

// Security headers: only load our own scripts, and block framing
app.use((req, res, next) => {
  res.set({
    "Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
  });
  next();
});

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI }),
  cookie: {
    httpOnly: true,                    // page scripts cannot read the cookie
    sameSite: "strict",                // helps against CSRF
    secure: NODE_ENV === "production", // HTTPS only when deployed
    maxAge: 30 * 60 * 1000,            // 30 minutes
  },
}));

// Brute-force protection: 5 failed attempts per IP in 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: { message: "Too many signups. Try again later." },
});

// Accept only plain strings, which blocks NoSQL operator injection
function readCredentials(body) {
  const { email, password } = body || {};
  if (typeof email !== "string" || typeof password !== "string") return null;
  return { email: email.trim().toLowerCase(), password };
}

function isValid({ email, password }) {
  return (
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    password.length >= 8 &&
    Buffer.byteLength(password) <= 72 && // bcrypt ignores anything longer
    /[A-Za-z]/.test(password) &&
    /\d/.test(password)
  );
}

app.post("/api/register", registerLimiter, async (req, res, next) => {
  try {
    const creds = readCredentials(req.body);
    if (!creds || !isValid(creds)) {
      return res.status(400).json({
        message: "Enter a valid email and a password of 8 to 10 characters with letters and numbers.",
      });
    }
    const passwordHash = await bcrypt.hash(creds.password, 12);
    await User.create({ email: creds.email, passwordHash });
    res.status(201).json({ message: "Account created. You can log in now." });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Could not create the account." });
    }
    next(err);
  }
});

app.post("/api/login", loginLimiter, async (req, res, next) => {
  try {
    const creds = readCredentials(req.body);
    const user = creds && await User.findOne({ email: creds.email });
    const ok = user && await bcrypt.compare(creds.password, user.passwordHash);
    if (!ok) {
      console.warn(`${new Date().toISOString()} failed login from ${req.ip}`);
      return res.status(401).json({ message: "Invalid email or password." });
    }
    req.session.regenerate((err) => { // new ID stops session fixation
      if (err) return next(err);
      req.session.userId = String(user._id);
      req.session.email = user.email;
      res.json({ message: "Logged in." });
    });
  } catch (err) {
    next(err);
  }
});

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ message: "Please log in." });
  next();
}

app.get("/api/profile", requireLogin, (req, res) => {
  res.json({ email: req.session.email });
});

app.post("/api/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out." });
  });
});

// Do not leak internal error details to the user
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: "Something went wrong." });
});

mongoose.connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
