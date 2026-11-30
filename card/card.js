// Set after the API is deployed. Empty = analytics, live edits and the lead form stay off.
const API_BASE = "https://card-api.netlabhome.com";

const $ = (id) => document.getElementById(id);
const src = (new URLSearchParams(location.search).get("s") || "direct").toLowerCase().slice(0, 24);
const SAFE_URL = /^(https:\/\/|mailto:)/i;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "link";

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

// Content: live profile from the API, then the bundled card.json, then the HTML as shipped.
async function getJSON(url, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, credentials: "omit" });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

function render(p) {
  document.title = p.name + (p.role ? " — " + p.role : "");
  $("name").textContent = p.name;
  $("role").textContent = p.role;
  $("pitch").textContent = p.pitch;
  $("tags").replaceChildren(...p.tags.map((t) => { const li = document.createElement("li"); li.textContent = t; return li; }));
  $("links").replaceChildren(...p.links.filter((l) => SAFE_URL.test(l.url)).map((l) => {
    const a = document.createElement("a");
    a.href = l.url;
    a.dataset.track = "click";
    a.dataset.target = slug(l.label);
    if (l.url.startsWith("https://")) a.rel = "noopener";
    const s = document.createElement("span"); s.textContent = l.label;
    a.append(s);
    if (l.sub) { const sm = document.createElement("small"); sm.textContent = l.sub; a.append(sm); }
    return a;
  }));
  if (API_BASE) $("save").href = API_BASE + "/api/card.vcf";
  $("exchange").dataset.enabled = p.show_exchange === false ? "0" : "1";
  setExchange();
}

let apiUp = false;
function setExchange() {
  const ex = $("exchange");
  ex.hidden = !(apiUp && ex.dataset.enabled !== "0");
}

(async () => {
  let p = null;
  if (API_BASE) { try { p = await getJSON(API_BASE + "/api/card", 4000); apiUp = true; } catch {} }
  if (!p) { try { p = await getJSON("card.json", 4000); } catch {} }
  if (p) render(p); else setExchange();
})();

send("view");
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-track]");
  if (a) send(a.dataset.track, a.dataset.target);
});

if (API_BASE) {
  const form = $("lead");
  const status = $("status");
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
