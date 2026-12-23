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
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const action = event.submitter ? event.submitter.value : "login";
  const { body } = await api(`/api/${action}`, "POST", {
    email: form.email.value,
    password: form.password.value,
  });
  message.textContent = body.message;
  form.password.value = "";
  refresh();
});

document.getElementById("logout").addEventListener("click", async () => {
  const { body } = await api("/api/logout", "POST");
  message.textContent = body.message;
  refresh();
});

refresh();
