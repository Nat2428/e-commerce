// === Data Global ===
let cartData = [];
let subtotalAmount = 0;
let shippingCost = 15000;
let discountAmount = 0;
let voucherApplied = false;

// === Format ke Rupiah ===
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  })
    .format(amount)
    .replace("IDR", "Rp");
}

// === Ambil data dari localStorage ===
function loadCartData() {
  const savedCart = localStorage.getItem("checkoutItems");
  if (savedCart) {
    try {
      cartData = JSON.parse(savedCart);
    } catch (e) {
      console.error("Error parsing checkoutItems:", e);
    }
  }

  renderCartItems();
  calculateTotal();
}

// === Tampilkan Produk Checkout ===
function renderCartItems() {
  const cartContainer = document.getElementById("cart-items");
  cartContainer.innerHTML = "";

  cartData.forEach((item) => {
    const priceIDR = item.price; // Karena udah IDR dari awal
    const itemElement = document.createElement("div");
    itemElement.className = "flex items-start gap-4 p-4 border rounded-lg";
    itemElement.innerHTML = `
      <img src="${item.image}" alt="${
      item.title || item.name
    }" class="w-16 h-16 object-cover rounded">
      <div class="flex-1">
        <h3 class="font-medium text-gray-100 line-clamp-2">${
          item.title || item.name
        }</h3>
        <div class="flex items-center justify-between mt-2">
          <span class="text-green-400 font-semibold">${formatCurrency(
            priceIDR
          )}</span>
          <span class="text-gray-400">x${item.quantity}</span>
        </div>
      </div>
      <div class="text-right">
        <div class="font-semibold text-gray-450">${formatCurrency(
          priceIDR * item.quantity
        )}</div>
      </div>
    `;
    cartContainer.appendChild(itemElement);
  });
}

// === Hitung Total Bayar ===
function calculateTotal() {
    subtotalAmount = cartData.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);      

  const totalAmount = subtotalAmount + shippingCost - discountAmount;

  document.getElementById("subtotal").textContent =
    formatCurrency(subtotalAmount);
  document.getElementById("shipping-cost").textContent =
    formatCurrency(shippingCost);
  document.getElementById("total-amount").textContent =
    formatCurrency(totalAmount);

  if (voucherApplied) {
    document.getElementById("discount-amount").textContent =
      "-" + formatCurrency(discountAmount);
  }
}

// === Ubah Ongkir ===
function updateShipping() {
  const selectedShipping = document.querySelector(
    'input[name="shipping"]:checked'
  ).value;
  if (selectedShipping === "reguler") shippingCost = 15000;
  else if (selectedShipping === "express") shippingCost = 25000;
  else if (selectedShipping === "same_day") shippingCost = 35000;

  calculateTotal();
}

// === Pakai Voucher ===
function applyVoucher() {
  const voucherCode = document
    .getElementById("voucher-input")
    .value.trim()
    .toUpperCase();

  if (voucherCode === "DISKON10") {
    discountAmount = Math.round(subtotalAmount * 0.1);
    voucherApplied = true;
  } else if (voucherCode === "GRATIS50") {
    discountAmount = 50000;
    voucherApplied = true;
  } else {
    alert("Kode voucher tidak valid!");
    return;
  }

  document.getElementById("voucher-applied").classList.remove("hidden");
  document.getElementById("voucher-discount").classList.remove("hidden");
  document.getElementById("voucher-input").value = "";

  calculateTotal();
}

function removeVoucher() {
  discountAmount = 0;
  voucherApplied = false;
  document.getElementById("voucher-applied").classList.add("hidden");
  document.getElementById("voucher-discount").classList.add("hidden");
  calculateTotal();
}

// === Modal Alamat ===
function changeAddress() {
  document.getElementById("address-modal").classList.remove("hidden");
  document.getElementById("address-modal").classList.add("flex");
}

function closeAddressModal() {
  document.getElementById("address-modal").classList.add("hidden");
  document.getElementById("address-modal").classList.remove("flex");
}

function addNewAddress() {
  alert("Fitur tambah alamat akan diarahkan ke halaman form alamat");
  closeAddressModal();
}

// === Proses Pesanan ===
function processCheckout() {
  const selectedPayment = document.querySelector(
    'input[name="payment"]:checked'
  ).value;
  const selectedShipping = document.querySelector(
    'input[name="shipping"]:checked'
  ).value;

  document.getElementById("loading-modal").classList.remove("hidden");
  document.getElementById("loading-modal").classList.add("flex");

  setTimeout(() => {
    document.getElementById("loading-modal").classList.add("hidden");
    document.getElementById("loading-modal").classList.remove("flex");

    document.getElementById("success-modal").classList.remove("hidden");
    document.getElementById("success-modal").classList.add("flex");

    localStorage.removeItem("cart");
    localStorage.removeItem("checkoutItems"); // clear checkout items

    console.log("Order processed:", {
      items: cartData,
      payment: selectedPayment,
      shipping: selectedShipping,
      total: subtotalAmount + shippingCost - discountAmount,
    });
  }, 2000);
}

// === Navigasi ===
function goBack() {
  window.history.back();
}

function goToOrders() {
  window.location.href = "profile_terbaru.html";
}

// === Inisialisasi ===
document.addEventListener("DOMContentLoaded", function () {
  loadCartData();
});

document
  .getElementById("voucher-input")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      applyVoucher();
    }
  });
