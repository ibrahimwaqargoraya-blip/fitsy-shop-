const PRODUCTS = {
  jackets: [
    { id: "j1", name: "Night Rider Bomber", price: 129, tag: "hot", tagLabel: "Best seller", colors: ["#1b1b1b", "#4b5320", "#7a6a53"], img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80", desc: "Water-repellent shell, satin lining." },
    { id: "j2", name: "Vintage Denim Jacket", price: 98, tag: "new", tagLabel: "New drop", colors: ["#3b5998", "#87a9c6", "#1b1b1b"], img: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80", desc: "Rigid 13oz selvedge denim." },
    { id: "j3", name: "Cloud Puffer Jacket", price: 149, tag: null, tagLabel: "", colors: ["#f4f2ee", "#101010", "#ff5c39"], img: "https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=800&q=80", desc: "Recycled down fill, matte ripstop." },
    { id: "j4", name: "Ecru Corduroy Trucker", price: 112, tag: "new", tagLabel: "Limited", colors: ["#e4d5b7", "#8b5e34", "#2f2f2f"], img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80", desc: "8-wale corduroy, vintage brass." }
  ],
  trousers: [
    { id: "t1", name: "Loose Utility Cargo", price: 84, tag: "hot", tagLabel: "Best seller", colors: ["#2f2f2f", "#7a6a53", "#4b5320"], img: "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=800&q=80", desc: "Ripstop cargo, six pockets." },
    { id: "t2", name: "Wide-Leg Pleated Trouser", price: 92, tag: null, tagLabel: "", colors: ["#101010", "#9a97a3", "#e4d5b7"], img: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80", desc: "Flowing viscose-wool blend." },
    { id: "t3", name: "Stonewash Straight Jean", price: 76, tag: "new", tagLabel: "Restocked", colors: ["#5d7a99", "#1b1b1b"], img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", desc: "Mid-weight denim, straight leg." },
    { id: "t4", name: "Tech Jogger Pant", price: 68, tag: null, tagLabel: "", colors: ["#101010", "#3a3a3a", "#d8ff3e"], img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80", desc: "Four-way stretch, tapered cuff." }
  ]
};

const cart = new Map();

const euro = (n) => `€${n}`;

/* ---------- Render products ---------- */

function cardHTML(p, variant) {
  const tagClass = p.tag === "hot" ? "card__tag--hot" : "card__tag--new";
  const tag = p.tag ? `<span class="card__tag ${tagClass}">${p.tagLabel}</span>` : "";
  const swatches = p.colors.map((c) => `<span class="card__swatch" style="background:${c}"></span>`).join("");
  return `
    <article class="card card--${variant}" data-id="${p.id}">
      <div class="card__media">
        ${tag}
        <img class="card__img" src="${p.img}" alt="${p.name}" loading="lazy" draggable="false" />
        <div class="card__glare"></div>
        <div class="card__quick">
          <button class="btn btn--primary btn--full" data-add="${p.id}">Add to bag — ${euro(p.price)}</button>
        </div>
      </div>
      <div class="card__body">
        <h3 class="card__name">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__row">
          <span class="card__price">${euro(p.price)}</span>
          <span class="card__colors">${swatches}</span>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  document.getElementById("jacketsGrid").innerHTML = PRODUCTS.jackets.map((p) => cardHTML(p, "track")).join("");
  document.getElementById("trousersGrid").innerHTML = PRODUCTS.trousers.map((p) => cardHTML(p, "zoom")).join("");
}

/* ---------- Mouse tracking tilt (jackets) ---------- */

function initMouseTracking() {
  document.querySelectorAll(".card--track").forEach((card) => {
    let raf = null;
    let target = { rx: 0, ry: 0 };

    const apply = () => {
      raf = null;
      const rect = card.getBoundingClientRect();
      const px = (target.mx - rect.left) / rect.width;
      const py = (target.my - rect.top) / rect.height;
      const ry = (px - 0.5) * 26;
      const rx = (0.5 - py) * 18;
      const shiftX = (px - 0.5) * 18;
      const shiftY = (py - 0.5) * 14;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      const img = card.querySelector(".card__img");
      if (img) img.style.transform = `scale(1.08) translate(${shiftX}px, ${shiftY}px)`;
      const glare = card.querySelector(".card__glare");
      if (glare) {
        glare.style.setProperty("--gx", `${px * 100}%`);
        glare.style.setProperty("--gy", `${py * 100}%`);
      }
    };

    card.addEventListener("mousemove", (e) => {
      target = { mx: e.clientX, my: e.clientY };
      if (!raf) raf = requestAnimationFrame(apply);
    });

    card.addEventListener("mouseleave", () => {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      card.style.transform = "";
      const img = card.querySelector(".card__img");
      if (img) img.style.transform = "";
    });
  });
}

/* ---------- Custom cursor ---------- */

function initCursor() {
  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("cursorDot");
  if (window.matchMedia("(hover: none)").matches) return;

  let cx = 0, cy = 0, tx = 0, ty = 0;
  window.addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%)`;
  });
  (function loop() {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button, .card")) cursor.classList.add("hovering");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button, .card")) cursor.classList.remove("hovering");
  });
}

/* ---------- Nav scroll state ---------- */

function initNav() {
  const nav = document.getElementById("nav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });
}

/* ---------- Scroll reveal + split chars ---------- */

function initReveals() {
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent.trim();
    el.innerHTML = text.split("").map((ch, i) =>
      `<span class="char" style="animation-delay:${i * 0.045}s">${ch === " " ? "&nbsp;" : ch}</span>`
    ).join("");
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

/* ---------- Magnetic buttons ---------- */

function initMagnetic() {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* ---------- Cart ---------- */

function findProduct(id) {
  return [...PRODUCTS.jackets, ...PRODUCTS.trousers].find((p) => p.id === id);
}

function saveCart() {
  try {
    localStorage.setItem("fitsy-cart", JSON.stringify([...cart]));
  } catch { /* storage unavailable (private mode, sandboxed iframe) */ }
}

function loadCart() {
  try {
    const raw = localStorage.getItem("fitsy-cart");
    if (raw) (JSON.parse(raw) || []).forEach(([id, qty]) => cart.set(id, qty));
  } catch { /* corrupted cart data is ignored */ }
}

function renderCart() {
  const items = document.getElementById("cartItems");
  const empty = document.getElementById("cartEmpty");
  const badge = document.getElementById("cartBadge");
  const countLabel = document.getElementById("cartCountLabel");
  const total = document.getElementById("cartTotal");

  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const sum = entries.reduce((total2, [id, qty]) => total2 + findProduct(id).price * qty, 0);

  items.innerHTML = entries.map(([id, qty]) => {
    const p = findProduct(id);
    return `
      <div class="cart-item">
        <img class="cart-item__img" src="${p.img}" alt="${p.name}" />
        <div class="cart-item__info">
          <div class="cart-item__name">${p.name}</div>
          <div class="cart-item__price">${euro(p.price)} each</div>
          <div class="cart-item__qty">
            <button data-dec="${id}" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button data-inc="${id}" aria-label="Increase">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-remove="${id}" aria-label="Remove">✕</button>
      </div>`;
  }).join("");

  empty.classList.toggle("hidden", count > 0);
  countLabel.textContent = `(${count})`;
  total.textContent = euro(sum);
  badge.textContent = count;
  badge.classList.toggle("show", count > 0);
  if (count > 0) {
    badge.classList.remove("pop");
    void badge.offsetWidth;
    badge.classList.add("pop");
  }
  saveCart();
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  showToast(`${findProduct(id).name} added to bag`);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function initCartUI() {
  const cartEl = document.getElementById("cart");
  const overlay = document.getElementById("cartOverlay");

  const open = () => { cartEl.classList.add("open"); overlay.classList.add("open"); };
  const close = () => { cartEl.classList.remove("open"); overlay.classList.remove("open"); };

  document.getElementById("cartBtn").addEventListener("click", open);
  document.getElementById("cartClose").addEventListener("click", close);
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.size === 0) { showToast("Your bag is empty"); return; }
    showToast("Demo store — checkout not wired up 🛠");
  });

  document.body.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add);
    const inc = e.target.closest("[data-inc]");
    if (inc) { cart.set(inc.dataset.inc, cart.get(inc.dataset.inc) + 1); renderCart(); }
    const dec = e.target.closest("[data-dec]");
    if (dec) {
      const id = dec.dataset.dec;
      const next = cart.get(id) - 1;
      if (next <= 0) cart.delete(id); else cart.set(id, next);
      renderCart();
    }
    const remove = e.target.closest("[data-remove]");
    if (remove) { cart.delete(remove.dataset.remove); renderCart(); }
  });
}

/* ---------- Newsletter ---------- */

function initNewsletter() {
  document.getElementById("newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    document.getElementById("newsletterOk").classList.add("show");
  });
}

/* ---------- Preloader ---------- */

function initPreloader() {
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  let progress = 0;
  const timer = setInterval(() => {
    progress = Math.min(progress + Math.random() * 22 + 8, 100);
    fill.style.width = `${progress}%`;
    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(() => preloader.classList.add("done"), 350);
    }
  }, 130);
}

/* ---------- Boot ---------- */

renderProducts();
loadCart();
renderCart();
initPreloader();
initCursor();
initNav();
initReveals();
initMagnetic();
initCartUI();
initNewsletter();
initMouseTracking();
