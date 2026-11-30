// Set after the API is deployed (e.g. "https://card-api.example.com"). Empty = analytics and lead form stay off.
const API_BASE = "https://card-api.netlabhome.com";

const src = (new URLSearchParams(location.search).get("s") || "direct").toLowerCase().slice(0, 24);

function send(type, target) {
  if (!API_BASE) return;
  fetch(API_BASE + "/api/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type, src, target: target || null }),
    keepalive: true,
    credentials: "omit",
  }).catch(() => {});
}

send("view");
document.querySelectorAll("[data-track]").forEach((el) =>
  el.addEventListener("click", () => send(el.dataset.track, el.dataset.target)));

if (API_BASE) {
  const section = document.getElementById("exchange");
  const form = document.getElementById("lead");
  const status = document.getElementById("status");
  section.hidden = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    status.className = "status";
    if (!d.name.trim() || !form.email.checkValidity() || !d.email) {
      status.classList.add("err");
      status.textContent = "Please enter your name and a valid email.";
      return;
    }
    const btn = form.querySelector("button");
    btn.disabled = true;
    try {
      const r = await fetch(API_BASE + "/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...d, src }),
      });
      if (r.status === 429) throw new Error("Too many attempts. Try again later.");
      if (!r.ok) throw new Error("Could not send. Check your details and try again.");
      form.reset();
      status.classList.add("ok");
      status.textContent = "Thanks, I'll be in touch.";
    } catch (err) {
      status.classList.add("err");
      status.textContent = err.message || "Network error. Try again.";
    } finally {
      btn.disabled = false;
    }
  });
}
