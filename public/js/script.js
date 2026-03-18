// =============================================
// public/js/script.js — EasyRent Frontend Logic
// All API calls, auth helpers, and UI utilities
// =============================================

const API = "http://localhost:3000/api";

// ---- Auth helpers (localStorage) ----
const saveAuth  = (t,u) => { localStorage.setItem("er_tok",t); localStorage.setItem("er_usr",JSON.stringify(u)); };
const getToken  = ()    => localStorage.getItem("er_tok");
const getUser   = ()    => { try{return JSON.parse(localStorage.getItem("er_usr"));}catch{return null;} };
const isLoggedIn= ()    => !!getToken();

function logout() {
  localStorage.removeItem("er_tok");
  localStorage.removeItem("er_usr");
  window.location.href = "/signin.html";
}

// ---- Core fetch wrapper ----
async function api(url, method="GET", body=null, auth=true, formData=false) {
  const headers = {};
  if (!formData) headers["Content-Type"] = "application/json";
  if (auth) {
    const tok = getToken();
    if (!tok) { window.location.href = "/signin.html"; return; }
    headers["Authorization"] = "Bearer " + tok;
  }
  const cfg = { method, headers };
  if (body) cfg.body = formData ? body : JSON.stringify(body);
  try {
    const res  = await fetch(API + url, cfg);
    const data = await res.json();
    if (res.status === 401) { logout(); return; }
    return { ok: res.ok, status: res.status, data };
  } catch(e) {
    return { ok: false, data: { message: "Network error. Is the server running on port 3000?" } };
  }
}

// ---- API shortcuts ----
const signupApi       = (n,e,p,r) => api("/auth/signup",  "POST", {name:n,email:e,password:p,role:r}, false);
const loginApi        = (e,p)     => api("/auth/login",   "POST", {email:e,password:p}, false);
const getVehiclesApi  = (f={})    => api("/vehicles?" + new URLSearchParams(f), "GET", null, false);
const getMyVehiclesApi= ()        => api("/vehicles/owner/my-vehicles");
const addVehicleApi   = (fd)      => api("/vehicles",     "POST", fd, true, true);
const updateVehicleApi= (id,fd)   => api("/vehicles/"+id, "PUT",  fd, true, true);
const deleteVehicleApi= (id)      => api("/vehicles/"+id, "DELETE");
const addReviewApi    = (id,data) => api("/vehicles/"+id+"/review", "POST", data);
const createBookingApi= (v,s,e,n) => api("/bookings",     "POST", {vehicleId:v,startDate:s,endDate:e,note:n});
const userBookingsApi = ()        => api("/bookings/user");
const ownerBookingsApi= ()        => api("/bookings/owner");
const updateStatusApi = (id,st)   => api("/bookings/"+id+"/status", "PUT", {status:st});
const cancelBookingApi= (id)      => api("/bookings/"+id, "DELETE");

// ---- UI helpers ----
function showAlert(id, msg, type="error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = "alert alert-"+type+" show";
  if (type === "success") setTimeout(() => el.className="alert", 4500);
}

function setLoading(id, on, txt="Submit") {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.disabled    = on;
  btn.textContent = on ? "Please wait…" : txt;
}

const vEmoji = t => ({car:"🚗",bike:"🏍️",scooter:"🛵"}[t]||"🚗");

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
}

function fmtPrice(n) { return "₹" + Number(n).toLocaleString("en-IN"); }

function starsHtml(r, c) {
  const full = Math.round(r||0);
  const s    = "★".repeat(full) + "☆".repeat(5-full);
  return c > 0
    ? `<span class="stars">${s}</span><span class="rn"> ${(r||0).toFixed(1)}</span><span class="rc"> (${c})</span>`
    : `<span class="stars" style="color:#ddd">★★★★★</span><span class="rc"> No reviews</span>`;
}

function imgSrc(url) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return "http://localhost:3000" + url;
}

// ---- Navbar renderer ----
function renderNav(active="") {
  const el = document.getElementById("main-nav");
  if (!el) return;
  const user = getUser();
  const li   = isLoggedIn();

  const dLink = li
    ? (user?.role==="owner"
      ? `<a href="/owner.html" class="${active==="owner"?"active":""}">Dashboard</a>`
      : `<a href="/user.html"  class="${active==="user" ?"active":""}">Dashboard</a>`)
    : "";

  const auth = li
    ? `<div class="nav-user"><div class="nav-avatar">${(user?.name||"U")[0].toUpperCase()}</div><span>${user?.name?.split(" ")[0]}</span></div>
       <button class="btn btn-ghost btn-sm" onclick="logout()">Sign Out</button>`
    : `<a href="/signin.html" class="btn btn-ghost btn-sm">Sign In</a>
       <a href="/signup.html" class="btn btn-primary btn-sm">Sign Up</a>`;

  el.innerHTML = `
    <a href="/index.html" class="nav-logo">
      <div class="nav-logo-box">🚗</div>Easy<span>Rent</span>
    </a>
    <div class="nav-links">
      <a href="/index.html" class="${active==="home"?"active":""}">Browse</a>
      ${dLink}
    </div>
    <div class="nav-auth">${auth}</div>
  `;
}

// ---- Vehicle card builder ----
function buildCard(v, ownerMode=false) {
  const src = imgSrc(v.imageUrl);
  const img = src
    ? `<img src="${src}" alt="${v.name}" onerror="this.style.display='none';this.nextSibling.style.display='flex'">`
    : "";
  const ph  = `<div class="vc-ph" style="${src?"display:none":""}">${vEmoji(v.type)}</div>`;

  let footerBtn = "";
  if (ownerMode) {
    footerBtn = `
      <button class="btn btn-outline btn-sm" onclick='openEdit(${JSON.stringify(v).replace(/'/g,"&#39;")})'>Edit</button>
      <button class="btn btn-danger btn-sm" onclick="delVehicle('${v._id}')">Delete</button>
    `;
  } else if (!isLoggedIn()) {
    footerBtn = `<a href="/signin.html" class="btn btn-outline btn-sm">Sign In</a>`;
  } else if (getUser()?.role==="user" && v.isAvailable) {
    footerBtn = `<button class="btn btn-primary btn-sm" onclick="openBook('${v._id}','${v.name.replace(/'/g,"&#39;")}',${v.pricePerDay})">Book Now</button>`;
  } else if (!v.isAvailable) {
    footerBtn = `<span class="badge b-unavail">Unavailable</span>`;
  }

  return `
    <div class="v-card">
      <div class="vc-img">
        ${img}${ph}
        <div class="vc-pill pill-${v.type}">${v.type}</div>
        <div class="vc-dot ${v.isAvailable?"dot-y":"dot-n"}"></div>
      </div>
      <div class="vc-body">
        <div class="vc-name">${v.name}</div>
        <div class="vc-meta"><span>🏷️ ${v.brand}</span><span>📍 ${v.location}</span></div>
        <div class="vc-stars">${starsHtml(v.rating, v.numberOfReviews)}</div>
        ${v.description?`<div class="vc-desc">${v.description}</div>`:""}
        <div class="vc-footer">
          <div class="vc-price">${fmtPrice(v.pricePerDay)} <span>/ day</span></div>
          ${footerBtn}
        </div>
      </div>
    </div>
  `;
}
