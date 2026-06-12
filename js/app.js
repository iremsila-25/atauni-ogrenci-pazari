/**
 * ATAÜNİ Öğrenci Pazarı - Merkezi JavaScript Kütüphanesi
 * Projedeki tüm ortak verileri ve LocalStorage tabanlı fonksiyonları barındırır.
 */

// ── ORTAK VERİ DETAYLARI ──
const STATIC_PRODUCTS = [
  { id: "s1", name: "Java Programlama Kitabı", cat: "Kitap", price: 150, desc: "İkinci el, iyi durumda. Temiz sayfalar, not alınmamış.", img: "images/book.jpg", emoji: "📚", isStatic: true, meta: "🏫 Sabit ilan" },
  { id: "s2", name: "Hesap Makinesi", cat: "Elektronik", price: 200, desc: "Bilimsel hesap makinesi, tam çalışıyor. Mühendislik öğrencileri için uygundur.", img: "images/calculator.jpg", emoji: "💻", isStatic: true, meta: "🏫 Sabit ilan" },
  { id: "s3", name: "Masa Lambası", cat: "Mobilya", price: 120, desc: "Ayarlanabilir, LED ışık, az kullanılmış. Ders çalışmak için konforlu aydınlatma sağlar.", img: "images/lamp.jpg", emoji: "🪑", isStatic: true, meta: "🏫 Sabit ilan" },
  { id: "s4", name: "Deri Ceket", cat: "Giyim", price: 600, desc: "Siyah renk, L beden, mükemmel durumda. Temiz kullanılmış.", img: "images/jacket.jpg", emoji: "👕", isStatic: true, meta: "🏫 Sabit ilan" },
  { id: "s5", name: "Bilgisayar Seti", cat: "Elektronik", price: 15000, desc: "Masaüstü bilgisayar + monitör. Temiz durumda, tüm aksesuarlarıyla birlikte.", img: "images/computer.jpg", emoji: "💻", isStatic: true, meta: "🏫 Sabit ilan" }
];

const CAT_ICONS = { 
  "Kitap": "📚", 
  "Elektronik": "💻", 
  "Mobilya": "🪑", 
  "Kırtasiye": "✏️", 
  "Giyim": "👕", 
  "Diğer": "📦" 
};

// ── LOCAL STORAGE YARDIMCILARI ──
function getProducts() {
  const userProducts = JSON.parse(localStorage.getItem("products") || "[]");
  return [...STATIC_PRODUCTS, ...userProducts];
}

function getProductByIdOrKey(idOrKey) {
  const all = getProducts();
  let found = all.find(p => String(p.id) === String(idOrKey));
  
  if (!found) {
    // Eski URL parametreleri ile uyumluluk için key kontrolü
    const compatibilityMap = {
      kitap: "s1",
      hesap: "s2",
      lamba: "s3",
      ceket: "s4",
      bilgisayar: "s5"
    };
    const realId = compatibilityMap[String(idOrKey).toLowerCase()];
    if (realId) {
      found = all.find(p => String(p.id) === String(realId));
    }
  }
  
  if (found) {
    return {
      ...found,
      image: found.img || found.image || null,
      meta: found.isStatic ? "🏫 Sabit ilan" : `📅 ${found.date || ""} · Kullanıcı ilanı`
    };
  }
  return null;
}

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

function saveFavorites(favs) {
  localStorage.setItem("favorites", JSON.stringify(favs));
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser") || "null");
}

// ── KULLANICI İŞLEMLERİ ──
function initials(name) {
  if (!name) return "?";
  const p = name.trim().split(" ");
  return p.length >= 2 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : p[0][0].toUpperCase();
}

// ── BİLDİRİM VE UI GÜNCELLEMELERİ ──
function showToast(msg, type = "success") {
  let t = document.getElementById("globalToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "globalToast";
    t.style.cssText = "position:fixed;bottom:24px;right:24px;color:white;padding:14px 22px;border-radius:12px;font-size:14px;font-weight:600;box-shadow:var(--shadow-lg);opacity:0;transform:translateY(10px);transition:all 0.3s cubic-bezier(0.16, 1, 0.3, 1);pointer-events:none;z-index:9999;font-family:inherit;display:flex;align-items:center;gap:8px;";
    document.body.appendChild(t);
  }
  
  // Tost rengini tipine göre ayarla
  if (type === "success") {
    t.style.background = "#10b981"; // Canlı yeşil
  } else if (type === "error") {
    t.style.background = "#ef4444"; // Canlı kırmızı
  } else {
    t.style.background = "var(--navy)";
  }
  
  t.textContent = msg;
  t.style.opacity = "1"; 
  t.style.transform = "translateY(0)";
  
  setTimeout(() => { 
    t.style.opacity = "0"; 
    t.style.transform = "translateY(10px)"; 
  }, 2500);
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  const badge = document.getElementById("cartBadge");
  if (badge) { 
    badge.textContent = total; 
    badge.style.display = total > 0 ? "flex" : "none"; 
  }
}

function checkUserSession() {
  const user = getCurrentUser();
  const profileBtns = document.querySelectorAll('a[href="profile.html"]');
  
  profileBtns.forEach(btn => {
    if (user) {
      if (btn.classList.contains("nav-icon-btn")) {
        btn.innerHTML = `<span style="font-size:12px;font-weight:700;background:var(--orange);color:white;padding:4px 8px;border-radius:6px;box-shadow: 0 2px 6px rgba(249,115,22,0.3);">${initials(user.name)}</span>`;
      } else {
        btn.textContent = `👤 ${user.name.split(" ")[0]}`;
      }
    }
  });

  // Mobil menüdeki Giriş butonunun oturum açılmışsa gizlenmesi veya profile dönüşmesi
  const loginMobileBtn = document.querySelector('.mobile-menu a[href="login.html"]');
  if (loginMobileBtn && user) {
    loginMobileBtn.style.display = "none";
  }
}

// ── TEMA YÖNETİMİ (KARANLIK MOD) ──
function initTheme() {
  const theme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", theme);
  const toggleBtns = document.querySelectorAll("#themeToggle");
  toggleBtns.forEach(btn => {
    btn.textContent = theme === "dark" ? "☀️" : "🌙";
  });
}

function toggleTheme() {
  const current = localStorage.getItem("theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  initTheme();
}

// ── İLAN DURUM VE DÜZENLEME İŞLEMLERİ ──
function markProductAsSold(productId) {
  const products = JSON.parse(localStorage.getItem("products") || "[]");
  const found = products.find(p => String(p.id) === String(productId));
  if (found) {
    found.isSold = true;
    localStorage.setItem("products", JSON.stringify(products));
    showToast("🤝 İlan satıldı olarak işaretlendi!");
    return true;
  }
  return false;
}

function updateProductDetails(productId, name, price, cat, desc) {
  const products = JSON.parse(localStorage.getItem("products") || "[]");
  const found = products.find(p => String(p.id) === String(productId));
  if (found) {
    found.name = name;
    found.price = Number(price);
    found.cat = cat;
    found.desc = desc;
    localStorage.setItem("products", JSON.stringify(products));
    showToast("✏️ İlan başarıyla güncellendi!");
    return true;
  }
  return false;
}

// ── SORU CEVAP SİSTEMİ (Q&A) ──
function getProductComments(productId) {
  return JSON.parse(localStorage.getItem(`comments_${productId}`) || "[]");
}

function addProductComment(productId, text, userEmail, userName) {
  const comments = getProductComments(productId);
  comments.push({
    id: Date.now(),
    text,
    userEmail,
    userName,
    date: new Date().toLocaleDateString("tr-TR"),
    answer: null
  });
  localStorage.setItem(`comments_${productId}`, JSON.stringify(comments));
  showToast("❓ Soru başarıyla gönderildi.");
}

function answerProductComment(productId, commentId, answerText) {
  const comments = getProductComments(productId);
  const found = comments.find(c => String(c.id) === String(commentId));
  if (found) {
    found.answer = answerText;
    localStorage.setItem(`comments_${productId}`, JSON.stringify(comments));
    showToast("💬 Cevabınız başarıyla iletildi.");
    return true;
  }
  return false;
}

// ── SATICI PUANLAMA VE YORUM SİSTEMİ ──
function getSellerReviews(email) {
  return JSON.parse(localStorage.getItem(`reviews_${email}`) || "[]");
}

function addSellerReview(email, rating, comment, reviewerName) {
  const reviews = getSellerReviews(email);
  reviews.push({
    rating: Number(rating),
    comment,
    reviewerName,
    date: new Date().toLocaleDateString("tr-TR")
  });
  localStorage.setItem(`reviews_${email}`, JSON.stringify(reviews));
  showToast("⭐ Değerlendirmeniz kaydedildi.");
}

// ── ORTAK AKSİYONLAR ──
function toggleFav(name, btn) {
  let favorites = getFavorites();
  const idx = favorites.indexOf(name);
  if (idx === -1) {
    favorites.push(name);
    if (btn) {
      btn.textContent = "♥";
      btn.classList.add("active");
      btn.title = "Favorilerden çıkar";
    }
    showToast("❤️ Ürün favorilere eklendi.");
  } else {
    favorites.splice(idx, 1);
    if (btn) {
      btn.textContent = "♡";
      btn.classList.remove("active");
      btn.title = "Favorilere ekle";
    }
    showToast("🤍 Ürün favorilerden çıkarıldı.");
  }
  saveFavorites(favorites);
  
  // Eğer favorites.html sayfasındaysak ve ürün kaldırıldıysa listeyi yeniden çiz
  if (typeof renderFavoritesPage === "function") {
    renderFavoritesPage();
  }
}

function addToCartGlobal(product) {
  if (product.isSold) {
    showToast("❌ Bu ürün satılmıştır, sepete eklenemez.", "error");
    return;
  }
  let cart = getCart();
  const existing = cart.find(i => i.name === product.name);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ 
      name: product.name, 
      price: product.price, 
      image: product.image || product.img || null, 
      quantity: 1 
    });
  }
  saveCart(cart);
  updateCartBadge();
  showToast("🛒 Ürün sepete eklendi!");
}

// Sayfa yüklendiğinde ortak elementleri ve dinleyicileri bağla
document.addEventListener("DOMContentLoaded", () => {
  // Mobil Hamburger Menü Dinleyicisi
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", () => {
      mobileMenu.classList.toggle("open");
    });
  }
  
  initTheme();
  updateCartBadge();
  checkUserSession();
});
