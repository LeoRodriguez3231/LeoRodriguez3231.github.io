// ===========================
//  CHECKOUT — Sistema completo
// ===========================

let cart         = JSON.parse(localStorage.getItem('sneaker-cart')) || [];
let currentStep  = 1;
let shippingCost = 8.99;
let shippingName = 'Envío estándar (3-5 días)';
let discount     = 0;
let paymentMethod = 'yape';

const COUPONS = {
  'SNKR10': { type: 'percent', value: 10, label: '10% de descuento' },
  'SNKR20': { type: 'percent', value: 20, label: '20% de descuento' },
  'FREE':   { type: 'shipping', value: 0,  label: 'Envío gratis'     },
};

// ===========================
//  INIT
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  if (cart.length === 0) {
    window.location.href = 'productos.html';
    return;
  }
  renderSummary();
  showPaymentForm('yape');
});

// ===========================
//  RESUMEN LATERAL
// ===========================
function renderSummary() {
  const container = document.getElementById('summaryItems');
  container.innerHTML = '';

  let subtotal = 0;

  cart.forEach(item => {
    subtotal += item.price * item.qty;
    const div = document.createElement('div');
    div.className = 'summary-item';
    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}"/>
      <div class="flex-grow-1">
        <p class="text-white small fw-semibold mb-0">${item.name}</p>
        <p class="text-muted small mb-0">x${item.qty}</p>
      </div>
      <span class="text-warning fw-bold small">S/ ${(item.price * item.qty).toFixed(2)}</span>
    `;
    container.appendChild(div);
  });

  updateTotals(subtotal);
}

function updateTotals(subtotal) {
  if (subtotal === undefined) {
    subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  }

  // Envío gratis si subtotal > 400
  const effectiveShipping = subtotal >= 400 ? 0 : shippingCost;
  const discountAmount = discount > 0
    ? parseFloat((subtotal * discount / 400).toFixed(2))
    : 0;
  const total = subtotal + effectiveShipping - discountAmount;

  document.getElementById('summarySubtotal').textContent = `S/ ${subtotal.toFixed(2)}`;
  document.getElementById('summaryShipping').textContent = effectiveShipping === 0 ? '🎉 Gratis' : `S/ ${effectiveShipping.toFixed(2)}`;
  document.getElementById('summaryDiscount').textContent = discountAmount > 0 ? `-S/ ${discountAmount.toFixed(2)}` : `S/ 0.00`;
  document.getElementById('summaryTotal').textContent    = `S/ ${total.toFixed(2)}`;

}

// ===========================
//  CUPÓN
// ===========================
function applyCoupon() {
  const code    = document.getElementById('couponInput').value.trim().toUpperCase();
  const msgEl   = document.getElementById('couponMsg');
  const coupon  = COUPONS[code];

  if (!coupon) {
    msgEl.innerHTML = `<span class="text-danger"><i class="bi bi-x-circle me-1"></i>Cupón inválido.</span>`;
    discount = 0;
    updateTotals();
    return;
  }

  if (coupon.type === 'percent') {
    discount = coupon.value;
    msgEl.innerHTML = `<span class="text-success"><i class="bi bi-check-circle me-1"></i>${coupon.label} aplicado ✅</span>`;
  } else if (coupon.type === 'shipping') {
    shippingCost = 0;
    msgEl.innerHTML = `<span class="text-success"><i class="bi bi-check-circle me-1"></i>${coupon.label} aplicado ✅</span>`;
  }

  updateTotals();
}

// ===========================
//  ENVÍO
// ===========================
function updateShipping(cost, name) {
  shippingCost = cost;
  shippingName = name;
  updateTotals();
}

// ===========================
//  NAVEGACIÓN DE STEPS
// ===========================
function goToStep(targetStep) {
  if (targetStep > currentStep) {
    if (!validateStep(currentStep)) return;
  }

  // Marcar step anterior como done
  if (targetStep > currentStep) {
    markStepDone(currentStep);
  }

  currentStep = targetStep;
  updateStepIndicators();
  unlockStep(targetStep);
  scrollToStep(targetStep);
}

function validateStep(step) {
  if (step === 1) return validatePersonalData();
  if (step === 2) return validateAddress();
  return true;
}

function markStepDone(step) {
  const indicator = document.getElementById(`step-indicator-${step}`);
  if (indicator) {
    indicator.classList.remove('active');
    indicator.classList.add('done');
    indicator.querySelector('.step-circle').innerHTML = '<i class="bi bi-check-lg"></i>';
  }
  // Marcar línea
  const lines = document.querySelectorAll('.step-line');
  if (lines[step - 1]) lines[step - 1].classList.add('done');
}

function updateStepIndicators() {
  document.querySelectorAll('.step').forEach((el, i) => {
    if (i + 1 === currentStep && !el.classList.contains('done')) {
      el.classList.add('active');
    } else if (i + 1 !== currentStep && !el.classList.contains('done')) {
      el.classList.remove('active');
    }
  });
}

function unlockStep(step) {
  const stepEl = document.getElementById(`step${step}`);
  if (!stepEl) return;
  stepEl.classList.remove('locked');
  stepEl.classList.add('unlocked');
}

function scrollToStep(step) {
  const el = document.getElementById(`step${step}`);
  if (el) {
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }
}

// ===========================
//  VALIDACIONES
// ===========================
function validatePersonalData() {
  let valid = true;

  const fields = [
    { id: 'chkNombre',   err: 'err-nombre',   check: v => v.length >= 2 },
    { id: 'chkApellido', err: 'err-apellido',  check: v => v.length >= 2 },
    { id: 'chkEmail',    err: 'err-email',     check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { id: 'chkTelefono', err: 'err-telefono',  check: v => v.length >= 7 },
    { id: 'chkDni',      err: 'err-dni',       check: v => v.length >= 7 },
  ];

  fields.forEach(f => {
    const input = document.getElementById(f.id);
    const errEl = document.getElementById(f.err);
    const val   = input.value.trim();
    if (!f.check(val)) {
      input.style.borderColor = '#ff6b6b';
      errEl.classList.add('show');
      valid = false;
    } else {
      input.style.borderColor = '#28a745';
      errEl.classList.remove('show');
    }
  });

  return valid;
}

function validateAddress() {
  let valid = true;

  const fields = [
    { id: 'chkDireccion', err: 'err-direccion', check: v => v.length >= 5 },
    { id: 'chkCiudad',    err: 'err-ciudad',    check: v => v.length >= 2 },
    { id: 'chkDistrito',  err: 'err-distrito',  check: v => v.length >= 2 },
    { id: 'chkPais',      err: 'err-pais',      check: v => v !== '' },
  ];

  fields.forEach(f => {
    const input = document.getElementById(f.id);
    const errEl = document.getElementById(f.err);
    const val   = input.value.trim();
    if (!f.check(val)) {
      input.style.borderColor = '#ff6b6b';
      errEl.classList.add('show');
      valid = false;
    } else {
      input.style.borderColor = '#28a745';
      errEl.classList.remove('show');
    }
  });

  return valid;
}

function validatePayment() {
  let valid = true;

  if (paymentMethod === 'yape') {
    const num  = document.getElementById('yapeNumero');
    const cod  = document.getElementById('yapeCodigo');
    const errN = document.getElementById('err-yape');
    const errC = document.getElementById('err-yapeCodigo');

    if (num.value.trim().length < 7) {
      num.style.borderColor = '#ff6b6b';
      errN.classList.add('show');
      valid = false;
    } else {
      num.style.borderColor = '#28a745';
      errN.classList.remove('show');
    }

    if (cod.value.trim().length < 6) {
      cod.style.borderColor = '#ff6b6b';
      errC.classList.add('show');
      valid = false;
    } else {
      cod.style.borderColor = '#28a745';
      errC.classList.remove('show');
    }
  }

  if (paymentMethod === 'tarjeta') {
    const num    = document.getElementById('cardNumber');
    const holder = document.getElementById('cardHolder');
    const exp    = document.getElementById('cardExp');
    const cvv    = document.getElementById('cardCvv');

    const checks = [
      { el: num,    err: 'err-cardNumber', check: v => v.replace(/\s/g, '').length === 16 },
      { el: holder, err: 'err-cardHolder', check: v => v.length >= 3 },
      { el: exp,    err: 'err-cardExp',    check: v => /^\d{2}\/\d{2}$/.test(v) },
      { el: cvv,    err: 'err-cardCvv',    check: v => v.length >= 3 },
    ];

    checks.forEach(c => {
      const errEl = document.getElementById(c.err);
      if (!c.check(c.el.value.trim())) {
        c.el.style.borderColor = '#ff6b6b';
        errEl.classList.add('show');
        valid = false;
      } else {
        c.el.style.borderColor = '#28a745';
        errEl.classList.remove('show');
      }
    });
  }

  if (paymentMethod === 'transferencia') {
    const op    = document.getElementById('transferenciaOp');
    const errOp = document.getElementById('err-transferenciaOp');
    if (op.value.trim().length < 6) {
      op.style.borderColor = '#ff6b6b';
      errOp.classList.add('show');
      valid = false;
    } else {
      op.style.borderColor = '#28a745';
      errOp.classList.remove('show');
    }
  }

  return valid;
}

// ===========================
//  PROCESAR PAGO
// ===========================
function processPayment() {
  if (!validatePayment()) return;

  // Simular loading
  const btn = document.querySelector('#step3 .btn-warning:last-child');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Procesando...`;

  setTimeout(() => {
    markStepDone(3);
    currentStep = 4;
    updateStepIndicators();
    showConfirmation();
  }, 2000);
}

// ===========================
//  CONFIRMACIÓN
// ===========================
function showConfirmation() {
  document.getElementById('step4').classList.remove('d-none');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const effectiveShipping = subtotal >= 100 ? 0 : shippingCost;
  const discountAmount = discount > 0
    ? parseFloat((subtotal * discount / 100).toFixed(2))
    : 0;
  const total = subtotal + effectiveShipping - discountAmount;

  // Email
  document.getElementById('confirmEmail').textContent =
    document.getElementById('chkEmail').value;

  // Items
  const itemsEl = document.getElementById('confirmItems');
  itemsEl.innerHTML = '';
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'd-flex justify-content-between mb-2';
    div.innerHTML = `
      <span class="text-muted small">${item.name} x${item.qty}</span>
      <span class="text-white small">S/ ${(item.price * item.qty).toFixed(2)}</span>
    `;
    itemsEl.appendChild(div);
  });

  document.getElementById('confirmShipping').textContent =
    effectiveShipping === 0 ? 'Gratis 🎉' : `S/${effectiveShipping.toFixed(2)}`;
  document.getElementById('confirmTotal').textContent = `S/${total.toFixed(2)}`;

  // Número de orden aleatorio
  const orderNum = 'SNK-' + Date.now().toString().slice(-8).toUpperCase();
  document.getElementById('orderNumber').textContent = orderNum;

  // Marcar step 4 como activo
  const ind4 = document.getElementById('step-indicator-4');
  if (ind4) {
    ind4.classList.add('active');
  }

  // Vaciar carrito
  localStorage.removeItem('sneaker-cart');
  cart = [];

  // Scroll
  setTimeout(() => {
    document.getElementById('step4').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 200);
}

// ===========================
//  MÉTODOS DE PAGO — UI
// ===========================
function showPaymentForm(method) {
  paymentMethod = method;
  document.getElementById('form-yape').classList.add('d-none');
  document.getElementById('form-tarjeta').classList.add('d-none');
  document.getElementById('form-transferencia').classList.add('d-none');
  document.getElementById(`form-${method}`).classList.remove('d-none');
}

// ===========================
//  TARJETA — Formato live
// ===========================
function formatCardNumber(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = val.replace(/(.{4})/g, '$1 ').trim();
  updateCardPreview();
  detectCardBrand(val);
}

function formatCardExp(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 4);
  if (val.length >= 2) val = val.slice(0, 2) + '/' + val.slice(2);
  input.value = val;
  document.getElementById('cardExpPreview').textContent = val || 'MM/AA';
}

function updateCardPreview() {
  const number = document.getElementById('cardNumber').value || '•••• •••• •••• ••••';
  const holder = document.getElementById('cardHolder').value.toUpperCase() || 'TU NOMBRE';

  document.getElementById('cardNumberPreview').textContent =
    number.length > 0 ? number : '•••• •••• •••• ••••';
  document.getElementById('cardHolderPreview').textContent =
    holder.length > 0 ? holder : 'TU NOMBRE';
}

function detectCardBrand(number) {
  const brandEl = document.getElementById('cardBrandPreview');
  if (/^4/.test(number))        brandEl.textContent = 'VISA';
  else if (/^5[1-5]/.test(number)) brandEl.textContent = 'MASTERCARD';
  else if (/^3[47]/.test(number))  brandEl.textContent = 'AMEX';
  else                              brandEl.textContent = 'CARD';
}
