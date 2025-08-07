// Data global
let cartData = [];
let subtotalAmount = 0;
let shippingCost = 15000;
let discountAmount = 0;
let voucherApplied = false;

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  })
    .format(amount)
    .replace("IDR", "Rp");
}

// Load cart data (mock data atau dari localStorage)
function loadCartData() {
  // Mock data - ganti dengan data dari localStorage atau API
  cartData = [
    {
      id: 1,
      title: "Fjallraven - Foldsack No. 1 Backpack",
      price: 109.95,
      image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
      quantity: 2,
    },
    {
      id: 2,
      title: "Mens Casual Premium Slim Fit T-Shirts",
      price: 22.3,
      image:
        "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg",
      quantity: 1,
    },
  ];

  // Atau ambil dari localStorage jika ada
  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    try {
      cartData = JSON.parse(savedCart);
    } catch (e) {
      console.error("Error parsing cart data:", e);
    }
  }

  renderCartItems();
  calculateTotal();
}

// Render cart items
function renderCartItems() {
  const cartContainer = document.getElementById("cart-items");
  cartContainer.innerHTML = "";

  cartData.forEach((item) => {
    const itemElement = document.createElement("div");
    itemElement.className = "flex items-start gap-4 p-4 border rounded-lg";

    const priceIDR = Math.round(item.price * 15000); // Convert USD to IDR (rough conversion)

    itemElement.innerHTML = `
                    <img src="${item.image}" alt="${
      item.title
    }" class="w-16 h-16 object-cover rounded">
                    <div class="flex-1">
                        <h3 class="font-medium text-gray-800 line-clamp-2">${
                          item.title
                        }</h3>
                        <div class="flex items-center justify-between mt-2">
                            <span class="text-orange-600 font-semibold">${formatCurrency(
                              priceIDR
                            )}</span>
                            <span class="text-gray-500">x${item.quantity}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="font-semibold text-gray-800">${formatCurrency(
                          priceIDR * item.quantity
                        )}</div>
                    </div>
                `;

    cartContainer.appendChild(itemElement);
  });
}

// Calculate total
function calculateTotal() {
  subtotalAmount = cartData.reduce((total, item) => {
    const priceIDR = Math.round(item.price * 15000);
    return total + priceIDR * item.quantity;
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

// Update shipping cost
function updateShipping() {
  const selectedShipping = document.querySelector(
    'input[name="shipping"]:checked'
  ).value;

  switch (selectedShipping) {
    case "reguler":
      shippingCost = 15000;
      break;
    case "express":
      shippingCost = 25000;
      break;
    case "same_day":
      shippingCost = 35000;
      break;
  }

  calculateTotal();
}

// Apply voucher
function applyVoucher() {
  const voucherCode = document
    .getElementById("voucher-input")
    .value.trim()
    .toUpperCase();

  if (voucherCode === "DISKON10") {
    discountAmount = Math.round(subtotalAmount * 0.1); // 10% discount
    voucherApplied = true;

    document.getElementById("voucher-applied").classList.remove("hidden");
    document.getElementById("voucher-discount").classList.remove("hidden");
    document.getElementById("voucher-input").value = "";

    calculateTotal();
  } else if (voucherCode === "GRATIS50") {
    discountAmount = 50000; // Rp 50.000 discount
    voucherApplied = true;

    document.getElementById("voucher-applied").classList.remove("hidden");
    document.getElementById("voucher-discount").classList.remove("hidden");
    document.getElementById("voucher-input").value = "";

    calculateTotal();
  } else {
    alert("Kode voucher tidak valid!");
  }
}

// Remove voucher
function removeVoucher() {
  discountAmount = 0;
  voucherApplied = false;

  document.getElementById("voucher-applied").classList.add("hidden");
  document.getElementById("voucher-discount").classList.add("hidden");

  calculateTotal();
}

// Change address
function changeAddress() {
  document.getElementById("address-modal").classList.remove("hidden");
  document.getElementById("address-modal").classList.add("flex");
}

// Close address modal
function closeAddressModal() {
  document.getElementById("address-modal").classList.add("hidden");
  document.getElementById("address-modal").classList.remove("flex");
}

// Add new address
function addNewAddress() {
  alert("Fitur tambah alamat akan diarahkan ke halaman form alamat");
  closeAddressModal();
}

// Process checkout
function processCheckout() {
  const selectedPayment = document.querySelector(
    'input[name="payment"]:checked'
  ).value;
  const selectedShipping = document.querySelector(
    'input[name="shipping"]:checked'
  ).value;

  // Show loading
  document.getElementById("loading-modal").classList.remove("hidden");
  document.getElementById("loading-modal").classList.add("flex");

  // Simulate API call
  setTimeout(() => {
    // Hide loading
    document.getElementById("loading-modal").classList.add("hidden");
    document.getElementById("loading-modal").classList.remove("flex");

    // Show success
    document.getElementById("success-modal").classList.remove("hidden");
    document.getElementById("success-modal").classList.add("flex");

    // Clear cart (optional)
    localStorage.removeItem("cart");

    console.log("Order processed:", {
      items: cartData,
      payment: selectedPayment,
      shipping: selectedShipping,
      total: subtotalAmount + shippingCost - discountAmount,
    });
  }, 2000);
}

// Navigation functions
function goBack() {
  window.history.back();
}

function goToOrders() {
  // Arahkan ke halaman orders
  window.location.href = "orders.html"; // Sesuaikan dengan halaman orders lu
}

// Handle Enter key for voucher input
document
  .getElementById("voucher-input")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      applyVoucher();
    }
  });

// Initialize page
document.addEventListener("DOMContentLoaded", function () {
  loadCartData();
});
