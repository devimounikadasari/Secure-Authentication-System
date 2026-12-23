const form = document.getElementById("form");
const account = document.getElementById("account");
const who = document.getElementById("who");
const message = document.getElementById("message");

async function api(url, method = "GET", data) {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  return { ok: res.ok, body: await res.json() };
}

async function refresh() {
  const { ok, body } = await api("/api/profile");
  form.hidden = ok;
  account.hidden = !ok;
  // textContent never runs HTML, which prevents XSS
  who.textContent = ok ? `Logged in as ${body.email}` : "";
  document.getElementById("setup").hidden = true;
  document.getElementById("setup-btn").hidden = !ok || body.twoFactor;
  document.getElementById("twofa-on").hidden = !ok || !body.twoFactor;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const action = event.submitter ? event.submitter.value : "login";
  const { body } = await api(`/api/${action}`, "POST", {
    email: form.email.value,
    password: form.password.value,
    code: form.code.value.trim(),
  });
  message.textContent = body.message;
  form.password.value = "";
  form.code.value = "";
  refresh();
});

document.getElementById("setup-btn").addEventListener("click", async () => {
  const { ok, body } = await api("/api/2fa/setup", "POST");
  message.textContent = body.message;
  if (!ok) return;
  document.getElementById("secret").textContent = body.secret.match(/.{4}/g).join(" ");
  document.getElementById("setup").hidden = false;
});

document.getElementById("enable-btn").addEventListener("click", async () => {
  const input = document.getElementById("setup-code");
  const { ok, body } = await api("/api/2fa/enable", "POST", { code: input.value.trim() });
  message.textContent = body.message;
  input.value = "";
  if (ok) refresh();
});

document.getElementById("logout").addEventListener("click", async () => {
  const { body } = await api("/api/logout", "POST");
  message.textContent = body.message;
  refresh();
});

refresh();
