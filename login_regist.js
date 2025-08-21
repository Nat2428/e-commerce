
// <-----------------------------------------------------PERBATASAN----------------------------------------------------->
const productContainer = document.getElementById("productContainer");
const cartBtn = document.getElementById("cartBtn");
const cartModal = document.getElementById("cartModal");
const closeCart = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const detailModal = document.getElementById("detailModal");
const closeDetail = document.getElementById("closeDetail");
const detailContent = document.getElementById("detailContent");

let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Ambil produk dari API
async function fetchProducts() {
  try {
    const res = await fetch("https://fakestoreapi.com/products");
    products = await res.json();
    renderProducts(products);
    updateCartDisplay();
  } catch (err) {
    productContainer.innerHTML =
      '<p class="text-red-500">Gagal memuat produk.</p>';
  }
}

// Render produk ke dalam container
function renderProducts(items) {
  productContainer.innerHTML = "";
  items.forEach((product) => {
    const item = document.createElement("div");
    item.className =
      "bg-gray-800 rounded-xl p-4 shadow flex flex-col justify-between";

    item.innerHTML = `
      <img src="${product.image}" alt="${product.title}" class="w-full h-40 object-contain rounded cursor-pointer" data-id="${product.id}">
      <h2 class="text-sm font-semibold mt-2 cursor-pointer line-clamp-1" data-id="${product.id}">${product.title}</h2>
      <p class="text-gray-400 text-xs line-clamp-1">${product.description}</p>
      <div class="text-green-400 font-bold my-2">$${product.price}</div>
      <button class="addToCart bg-purple-600 hover:bg-purple-700 text-white py-1 rounded mt-auto" data-id="${product.id}">Tambah ke Keranjang</button>
    `;

    productContainer.appendChild(item);
  });

  // Event listener tombol keranjang dan detail
  document.querySelectorAll(".addToCart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.getAttribute("data-id"));
      const product = products.find((p) => p.id === id);
      addToCart(product);
    });
  });

  document.querySelectorAll("img[data-id], h2[data-id]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = parseInt(el.getAttribute("data-id"));
      const product = products.find((p) => p.id === id);
      openDetailModal(product);
    });
  });
}

function addToCart(product) {
  const found = cart.find((p) => p.id === product.id);
  if (found) {
    found.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart();
  updateCartDisplay();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartDisplay() {
  cartCount.textContent = cart.reduce((acc, item) => acc + item.quantity, 0);
  cartItemsEl.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    total += item.price * item.quantity;
    const li = document.createElement("li");
    li.className =
      "flex justify-between items-center border-b pb-1 text-sm cursor-pointer";

    li.innerHTML = `
      <div class="flex items-center space-x-2">
        <img src="${item.image}" alt="${
      item.title
    }" class="w-12 h-12 object-contain rounded">
        <span>${item.title} x ${item.quantity}</span>
      </div>
      <span>$${(item.price * item.quantity).toFixed(2)}</span>
      <button class="text-red-500 ml-4" data-id="${item.id}">Hapus</button>
    `;

    li.addEventListener("click", () => openDetailModal(item));

    const deleteBtn = li.querySelector("button");
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeFromCart(item.id);
    });

    cartItemsEl.appendChild(li);
  });

  cartTotalEl.textContent = total.toFixed(2);
}

function openDetailModal(product) {
  detailContent.innerHTML = `
    <img src="${product.image}" class="w-full h-64 object-contain mb-4 rounded">
    <h2 class="text-xl font-bold mb-2">${product.title}</h2>
    <p class="text-gray-400 text-sm mb-2 capitalize">${product.category}</p>
    <p class="mb-4 text-sm">${product.description}</p>
    <div class="text-lg font-bold mb-4">$${product.price}</div>
    <button class="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded" onclick='addToCart(${JSON.stringify(
      product
    )})'>Tambah ke Keranjang</button>
  `;
  detailModal.classList.remove("hidden");
  detailModal.classList.add("flex");
}

cartBtn.addEventListener("click", () => {
  cartModal.classList.remove("hidden");
  cartModal.classList.add("flex");
});

closeCart.addEventListener("click", () => {
  cartModal.classList.add("hidden");
});

closeDetail.addEventListener("click", () => {
  detailModal.classList.add("hidden");
});

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartDisplay();
}

fetchProducts();
