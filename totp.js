// Time-based one-time passwords (RFC 6238), as used by authenticator apps
const crypto = require("crypto");
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // base32

function newSecret() {
  return Array.from(crypto.randomBytes(32), (b) => ALPHABET[b % 32]).join("");
}

function decode(secret) {
  let bits = "";
  for (const c of secret) bits += ALPHABET.indexOf(c).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
}

function codeAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = crypto.createHmac("sha1", decode(secret)).update(counter).digest();
  const offset = hash[hash.length - 1] & 0xf;
  const number = (hash.readUInt32BE(offset) & 0x7fffffff) % 1000000;
  return String(number).padStart(6, "0");
}

// Returns the matching 30-second step, or null. Allows one step of clock drift.
function verify(secret, code, now = Date.now()) {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
  const current = Math.floor(now / 30000);
  for (const step of [current - 1, current, current + 1]) {
    if (crypto.timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code))) return step;
  }
  return null;
}

module.exports = { newSecret, codeAt, verify };
