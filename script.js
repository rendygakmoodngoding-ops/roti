// ================== NAVBAR SOLID SAAT SCROLL ==================
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

// ================== ACTIVE LINK SAAT SCROLL ==================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav.links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 140;
    if (window.scrollY >= top) current = sec.getAttribute('id');
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});

// ================== NOMOR WHATSAPP TOKO ==================
// GANTI nomor ini dengan nomor WhatsApp toko kamu (format: kode negara tanpa + atau 0 di depan)
// contoh: 08123456789 -> jadi 6281234567890
const WHATSAPP_NUMBER = "6281234567890";

// ================== FILTER MENU (Roti / Kue / Brownies) ==================
const menuTabs = document.querySelectorAll('.menu-tab');
const menuCards = document.querySelectorAll('.menu-card');

menuTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    menuTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.getAttribute('data-filter');

    menuCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      if (filter === 'semua' || cat === filter) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ================== KERANJANG BELANJA ==================
let cart = []; // { name, price, qty }

const cartBtn = document.getElementById('cartBtn');
const cartPanel = document.getElementById('cartPanel');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEl = document.getElementById('cartCount');
const cartCheckoutBtn = document.getElementById('cartCheckout');

function formatRupiah(num) {
  return "Rp " + num.toLocaleString('id-ID');
}

function openCart() {
  cartPanel.classList.add('open');
  cartOverlay.classList.add('open');
}
function closeCart() {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  renderCart();
  openCart();
}

function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  renderCart();
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(name);
  } else {
    renderCart();
  }
}

function renderCart() {
  // update badge jumlah item
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  cartCountEl.textContent = totalQty;

  // kosong
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Keranjang masih kosong. Yuk tambah menu favoritmu!</p>';
    cartTotalEl.textContent = formatRupiah(0);
    cartCheckoutBtn.setAttribute('href', '#');
    return;
  }

  // render list item
  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item" data-name="${item.name}">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>${formatRupiah(item.price)}</span>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn qty-minus" aria-label="Kurangi">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn qty-plus" aria-label="Tambah">+</button>
      </div>
    </div>
  `).join('');

  // hitung total harga
  const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  cartTotalEl.textContent = formatRupiah(total);

  // pasang event tombol qty di tiap item
  cartItemsEl.querySelectorAll('.cart-item').forEach(row => {
    const name = row.getAttribute('data-name');
    row.querySelector('.qty-minus').addEventListener('click', () => changeQty(name, -1));
    row.querySelector('.qty-plus').addEventListener('click', () => changeQty(name, 1));
  });

  // susun pesan WhatsApp otomatis dari isi keranjang
  let message = "Halo Delicious, saya mau pesan:\n";
  cart.forEach(item => {
    message += `- ${item.name} x${item.qty} (${formatRupiah(item.price * item.qty)})\n`;
  });
  message += `\nTotal: ${formatRupiah(total)}`;
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  cartCheckoutBtn.setAttribute('href', waLink);
}

// pasang event ke semua tombol "Tambah" di kartu menu
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.getAttribute('data-name');
    const price = parseInt(btn.getAttribute('data-price'), 10);
    addToCart(name, price);

    // sedikit animasi feedback di tombol
    btn.classList.add('added');
    const original = btn.innerHTML;
    btn.innerHTML = 'Ditambahkan ✓';
    setTimeout(() => {
      btn.innerHTML = original;
      btn.classList.remove('added');
    }, 900);
  });
});
