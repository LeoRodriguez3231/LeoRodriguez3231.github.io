// ===========================
//  CARRITO — Sistema completo
//  con localStorage
// ===========================

let cart = JSON.parse(localStorage.getItem('sneaker-cart')) || [];

// Guardar en localStorage
function saveCart() {
  localStorage.setItem('sneaker-cart', JSON.stringify(cart));
}

// Actualizar badge contador
function updateCartBadge() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => {
    el.textContent = total;
    el.style.transform = 'scale(1.4)';
    setTimeout(() => (el.style.transform = 'scale(1)'), 200);
  });
}

// Agregar producto
function addToCart(name, price, image) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, image, qty: 1 });
  }
  saveCart();
  updateCartBadge();
  renderCart();
  showToast(`✅ "${name}" agregado al carrito`);

  // Abrir offcanvas automáticamente
  const offcanvasEl = document.getElementById('cartOffcanvas');
  if (offcanvasEl) {
    const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);
    offcanvas.show();
  }
}

// Eliminar producto
function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  saveCart();
  updateCartBadge();
  renderCart();
}

// Cambiar cantidad
function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(name);
    return;
  }
  saveCart();
  updateCartBadge();
  renderCart();
}

// Vaciar carrito
function clearCart() {
  cart = [];
  saveCart();
  updateCartBadge();
  renderCart();
}

// Renderizar panel del carrito
function renderCart() {
  const cartItems  = document.getElementById('cartItems');
  const cartTotal  = document.getElementById('cartTotal');
  const cartEmpty  = document.getElementById('cartEmpty');
  const cartFooter = document.getElementById('cartFooter');

  if (!cartItems) return;

  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartEmpty.classList.remove('d-none');
    cartFooter.classList.add('d-none');
    return;
  }

  cartEmpty.classList.add('d-none');
  cartFooter.classList.remove('d-none');

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    const div = document.createElement('div');
    div.className = 'cart-item d-flex align-items-center gap-3 p-3 rounded-3 mb-2';
    div.innerHTML = `
      <img
        src="${item.image}"
        alt="${item.name}"
        class="rounded-2"
        style="width:60px; height:60px; object-fit:cover; flex-shrink:0;"
      />
      <div class="flex-grow-1 overflow-hidden">
        <p class="fw-semibold mb-0 text-white small text-truncate">${item.name}</p>
        <p class="text-warning small mb-1">S/ ${item.price.toFixed(2)}</p>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-qty rounded-circle"
                  onclick="changeQty('${item.name}', -1)">−</button>
          <span class="text-white small fw-bold">${item.qty}</span>
          <button class="btn btn-sm btn-qty rounded-circle"
                  onclick="changeQty('${item.name}', 1)">+</button>
        </div>
      </div>
      <div class="text-end flex-shrink-0">
        <p class="fw-bold text-warning mb-2 small">S/ ${(item.price * item.qty).toFixed(2)}</p>
        <button class="btn btn-sm btn-remove" onclick="removeFromCart('${item.name}')">
          <i class="bi bi-trash3"></i>
        </button>
      </div>
    `;
    cartItems.appendChild(div);
  });

  cartTotal.textContent = `S/ ${total.toFixed(2)}`;
}

// ===========================
//  TOAST
// ===========================
function showToast(message) {
  const toastEl  = document.getElementById('cartToast');
  const toastMsg = document.getElementById('toastMessage');
  if (!toastEl) return;
  toastMsg.textContent = message;
  const toast = new bootstrap.Toast(toastEl, { delay: 2500 });
  toast.show();
}

// ===========================
//  NAVBAR — efecto scroll
// ===========================
const navbar = document.getElementById('mainNavbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ===========================
//  CLICK — Agregar al carrito
// ===========================
document.addEventListener('click', e => {
  const btn = e.target.closest('.add-cart-btn');
  if (!btn) return;

  const name  = btn.getAttribute('data-product');
  const price = parseFloat(btn.getAttribute('data-price'));
  const image = btn.getAttribute('data-image');

  if (!name || isNaN(price)) return;
  addToCart(name, price, image);
});

// ===========================
//  CLICK — Abrir carrito
// ===========================
document.addEventListener('click', e => {
  const link = e.target.closest('.cart-trigger');
  if (!link) return;
  e.preventDefault();
  const offcanvasEl = document.getElementById('cartOffcanvas');
  if (offcanvasEl) {
    const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);
    offcanvas.show();
  }
});

// ===========================
//  FILTROS — página productos
// ===========================
const filterBtns   = document.querySelectorAll('.filter-btn');
const productItems = document.querySelectorAll('.product-item');
const noResults    = document.getElementById('noResults');

if (filterBtns.length > 0) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active', 'btn-warning');
        b.classList.add('btn-outline-light');
      });
      btn.classList.add('active', 'btn-warning');
      btn.classList.remove('btn-outline-light');

      const filter = btn.getAttribute('data-filter');
      let visible = 0;

      productItems.forEach(item => {
        const match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.style.display = match ? 'block' : 'none';
        if (match) visible++;
      });

      if (noResults) noResults.classList.toggle('d-none', visible > 0);
    });
  });
}

// ===========================
//  FORMULARIO CONTACTO
// ===========================
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.classList.add('was-validated');
      return;
    }
    contactForm.classList.add('d-none');
    formSuccess.classList.remove('d-none');
  });
}

// ===========================
//  ANIMACIÓN CARDS — scroll
// ===========================
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity    = '1';
        entry.target.style.transform  = 'translateY(0)';
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.product-card, .value-card, .team-card').forEach(card => {
  card.style.opacity   = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(card);
});

// ===========================
//  INIT
// ===========================
updateCartBadge();
renderCart();
