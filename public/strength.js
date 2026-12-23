// Password strength rules, used by both the browser and the server
const COMMON = ["password", "passw0rd", "qwerty", "admin", "welcome", "iloveyou", "test", "letmein", "abc", "123456", "12345678"];
const LABELS = ["Too common", "Very weak", "Weak", "Good", "Strong", "Very strong"];

function checkStrength(password) {
  const lower = password.toLowerCase();
  const base = lower.replace(/[^a-z]+$/, ""); // "Test12345" becomes "test"
  if (COMMON.includes(lower) || COMMON.includes(base)) {
    return { score: 0, label: LABELS[0], tips: ["avoid common words"] };
  }
  const rules = [
    [password.length >= 8, "use 8 or more characters"],
    [password.length >= 12, "use 12 or more characters"],
    [/[a-z]/.test(password) && /[A-Z]/.test(password), "mix upper and lower case"],
    [/\d/.test(password), "add a number"],
    [/[^A-Za-z0-9]/.test(password), "add a symbol"],
  ];
  const score = Math.max(1, rules.filter(([passed]) => passed).length);
  const tips = rules.filter(([passed]) => !passed).map(([, tip]) => tip);
  return { score, label: LABELS[score], tips };
}

if (typeof module !== "undefined") {
  module.exports = checkStrength; // server
} else {
  const input = document.getElementById("password");
  const meter = document.getElementById("strength");
  const text = document.getElementById("strength-text");
  const update = () => {
    meter.hidden = !input.value;
    if (!input.value) return;
    const { score, label, tips } = checkStrength(input.value);
    meter.dataset.score = score;
    text.textContent = tips.length ? `${label}: ${tips[0]}` : label;
  };
  input.addEventListener("input", update);
  // Refresh after app.js clears the password box and shows a message
  new MutationObserver(update).observe(document.getElementById("message"), { childList: true });
}
