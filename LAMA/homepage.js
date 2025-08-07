// Global variables
let allProducts = [];
let filteredProducts = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// DOM elements
const productsGrid = document.getElementById("productsGrid");
const loading = document.getElementById("loading");
const noResults = document.getElementById("noResults");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartFooter = document.getElementById("cartFooter");
const cartTotal = document.getElementById("cartTotal");
const productModal = document.getElementById("productModal");
const modalContent = document.getElementById("modalContent");

document.addEventListener("DOMContentLoaded", function () {
  fetchProducts();
  updateCartCount();
  bindEvents();
}); 

// Fetch API
async function fetchProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    allProducts = await response.json();
    filteredProducts = [...allProducts];
    displayProducts();
    updateResultCount();
  } catch (error) {
    console.error("Error fetching products:", error);
    loading.innerHTML =
      '<p class="text-red-500">Gagal memuat produk. Silakan refresh halaman.</p>';
  }
}

// Tampilan Produk
function displayProducts() {
  loading.classList.add("hidden");

  if (filteredProducts.length === 0) {
    productsGrid.classList.add("hidden");
    noResults.classList.remove("hidden");
    return;
  }

  noResults.classList.add("hidden");
  productsGrid.classList.remove("hidden");

  productsGrid.innerHTML = filteredProducts
    .map(
      (product) => `
                <div class="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden cursor-pointer product-card" data-id="${
                  product.id
                }">
                    <div class="aspect-square overflow-hidden">
                        <img src="${product.image}" alt="${
        product.title
      }" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300">
                    </div>
                    <div class="p-4">
                        <div class="text-xs text-orange-500 font-medium mb-2 uppercase">${
                          product.category
                        }</div>
                        <h3 class="font-semibold text-gray-800 mb-2 line-clamp-2 h-12">${
                          product.title
                        }</h3>
                        <div class="flex items-center mb-3">
                            <div class="flex text-yellow-400 text-sm">
                                ${generateStars(product.rating.rate)}
                            </div>
                            <span class="text-gray-500 text-sm ml-2">(${
                              product.rating.count
                            })</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="text-xl font-bold text-gray-800">Rp ${formatPrice(
                              product.price
                            )}</div>
                            <button class="add-to-cart bg-orange-500 text-white p-2 rounded-lg hover:bg-orange-600 transition-colors" data-id="${
                              product.id
                            }">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `
    )
    .join("");

  // Bind product click events
  bindProductEvents();
}

// Ngebuat ratting
function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  let stars = "";
  for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
  if (halfStar) stars += '<i class="fas fa-star-half-alt"></i>';
  for (let i = 0; i < emptyStars; i++) stars += '<i class="far fa-star"></i>';

  return stars;
}

// Harganya
function formatPrice(price) {
  return (price * 15000).toLocaleString("id-ID");
}

// Bind events
function bindEvents() {
  // Search
  searchBtn.addEventListener("click", handleSearch);
  searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") handleSearch();
  });

  // Sort
  sortSelect.addEventListener("change", handleSort);

  // Categories
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document
        .querySelectorAll(".category-btn")
        .forEach((b) =>
          b.classList.remove(
            "text-orange-500",
            "border-b-2",
            "border-orange-500"
          )
        );
      this.classList.add("text-orange-500", "border-b-2", "border-orange-500");
      filterByCategory(this.dataset.category);
    });
  });

  // Keranjang
  cartBtn.addEventListener("click", openCart);
  closeCart.addEventListener("click", closeCartSidebar);
  cartOverlay.addEventListener("click", closeCartSidebar);

  // Modal
  productModal.addEventListener("click", function (e) {
    if (e.target === this) closeModal();
  });
}

// Bind product events
function bindProductEvents() {
  // Product cards
  document.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", function (e) {
      if (!e.target.closest(".add-to-cart")) {
        openProductDetail(this.dataset.id);
      }
    });
  });

  // tombol Tambah ke keranjang 
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      addToCart(this.dataset.id);
    });
  });
}

// Search / Pencarian
function handleSearch() {
  const query = searchInput.value.toLowerCase().trim();
  if (query) {
    filteredProducts = allProducts.filter(
      (product) =>
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  } else {
    filteredProducts = [...allProducts];
  }
  displayProducts();
  updateResultCount();
}

// Sort functionality
function handleSort() {
  const sortBy = sortSelect.value;

  switch (sortBy) {
    case "price-low":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      filteredProducts.sort((a, b) => b.rating.rate - a.rating.rate);
      break;
    default:
      filteredProducts.sort((a, b) => a.id - b.id);
  }

  displayProducts();
}

// Filter dari kategori
function filterByCategory(category) {
  if (category === "all") {
    filteredProducts = [...allProducts];
  } else {
    filteredProducts = allProducts.filter(
      (product) => product.category === category
    );
  }
  displayProducts();
  updateResultCount();
}

// Update count 
function updateResultCount() {
  resultCount.textContent = `Menampilkan ${filteredProducts.length} dari ${allProducts.length} produk`;
}

// Cart fungsi
function addToCart(productId) {
  const product = allProducts.find((p) => p.id == productId);
  const existingItem = cart.find((item) => item.id == productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  updateCartDisplay();

  // alret Sukses masukan ke keranjang
  showToast("Produk ditambahkan ke keranjang!");
}

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;
}

function updateCartDisplay() {
  if (cart.length === 0) {
    cartItems.innerHTML = `
                    <div class="text-center text-gray-500 py-12">
                        <i class="fas fa-shopping-cart text-4xl mb-4"></i>
                        <p>Keranjang kosong</p>
                    </div>
                `;
    cartFooter.classList.add("hidden");
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
                <div class="flex items-center space-x-4 p-4 border-b">
                    <img src="${item.image}" alt="${
        item.title
      }" class="w-16 h-16 object-cover rounded">
                    <div class="flex-1">
                        <h4 class="font-medium text-sm line-clamp-2">${
                          item.title
                        }</h4>
                        <div class="text-orange-500 font-semibold">Rp ${formatPrice(
                          item.price
                        )}</div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button class="cart-decrease bg-gray-200 w-8 h-8 rounded flex items-center justify-center" data-id="${
                          item.id
                        }">-</button>
                        <span class="w-8 text-center">${item.quantity}</span>
                        <button class="cart-increase bg-orange-500 text-white w-8 h-8 rounded flex items-center justify-center" data-id="${
                          item.id
                        }">+</button>
                    </div>
                </div>
            `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = `Rp ${formatPrice(total)}`;
  cartFooter.classList.remove("hidden");

  // Pengaitkan event untuk tombol tambah dan kurang
  bindCartEvents();
}

function bindCartEvents() {
  document.querySelectorAll(".cart-increase").forEach((btn) => {
    btn.addEventListener("click", function () {
      const item = cart.find((item) => item.id == this.dataset.id);
      item.quantity += 1;
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartCount();
      updateCartDisplay();
    });
  });

  document.querySelectorAll(".cart-decrease").forEach((btn) => {
    btn.addEventListener("click", function () {
      const itemIndex = cart.findIndex((item) => item.id == this.dataset.id);
      if (cart[itemIndex].quantity > 1) {
        cart[itemIndex].quantity -= 1;
      } else {
        cart.splice(itemIndex, 1);
      }
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartCount();
      updateCartDisplay();
    });
  });
}

function openCart() {
  updateCartDisplay();
  cartSidebar.classList.remove("translate-x-full");
  cartOverlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCartSidebar() {
  cartSidebar.classList.add("translate-x-full");
  cartOverlay.classList.add("hidden");
  document.body.style.overflow = "auto";
}

// Product detail modal
function openProductDetail(productId) {
  const product = allProducts.find((p) => p.id == productId);

  modalContent.innerHTML = `
                <div class="flex justify-between items-start mb-6">
                    <h2 class="text-2xl font-bold">${product.title}</h2>
                    <button onclick="closeModal()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div class="grid md:grid-cols-2 gap-8">
                    <div>
                        <img src="${product.image}" alt="${
    product.title
  }" class="w-full h-96 object-cover rounded-lg">
                    </div>
                    
                    <div>
                        <div class="text-sm text-orange-500 font-medium mb-2 uppercase">${
                          product.category
                        }</div>
                        <div class="flex items-center mb-4">
                            <div class="flex text-yellow-400">
                                ${generateStars(product.rating.rate)}
                            </div>
                            <span class="text-gray-500 ml-2">(${
                              product.rating.count
                            } reviews)</span>
                        </div>
                        
                        <div class="text-3xl font-bold text-gray-800 mb-6">Rp ${formatPrice(
                          product.price
                        )}</div>
                        
                        <div class="mb-6">
                            <h3 class="font-semibold mb-2">Deskripsi Produk</h3>
                            <p class="text-gray-600 leading-relaxed">${
                              product.description
                            }</p>
                        </div>
                        
                        <div class="space-y-4">
                            <button onclick="addToCart(${
                              product.id
                            }); showToast('Produk ditambahkan ke keranjang!')" class="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors">
                                <i class="fas fa-shopping-cart mr-2"></i>
                                Tambah ke Keranjang
                            </button>
                            <button class="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors">
                                <i class="fas fa-bolt mr-2"></i>
                                Beli Sekarang
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Comments Section -->
                <div class="mt-8 border-t pt-8">
                    <h3 class="text-xl font-bold mb-6">Reviews & Komentar</h3>
                    
                    <!-- Add Comment Form -->
                    <div class="bg-gray-50 p-4 rounded-lg mb-6">
                        <h4 class="font-semibold mb-3">Tulis Review</h4>
                        <div class="mb-3">
                            <label class="block text-sm font-medium mb-2">Rating:</label>
                            <div class="flex space-x-1">
                                ${[1, 2, 3, 4, 5]
                                  .map(
                                    (star) => `
                                    <button class="rating-star text-2xl text-gray-300 hover:text-yellow-400" data-rating="${star}">
                                        <i class="fas fa-star"></i>
                                    </button>
                                `
                                  )
                                  .join("")}
                            </div>
                        </div>
                        <textarea class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" rows="3" placeholder="Tulis komentar Anda..."></textarea>
                        <button class="mt-3 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors">
                            Kirim Review
                        </button>
                    </div>
                    
                    <!-- Sample Comments -->
                    <div class="space-y-4">
                        <div class="border-b pb-4">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center space-x-2">
                                    <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                        <i class="fas fa-user text-sm"></i>
                                    </div>
                                    <span class="font-medium">Budi Santoso</span>
                                </div>
                                <div class="flex text-yellow-400 text-sm">
                                    ${generateStars(5)}
                                </div>
                            </div>
                            <p class="text-gray-600">Produk sangat bagus, sesuai dengan deskripsi. Pengiriman cepat dan packaging rapi!</p>
                            <div class="text-xs text-gray-400 mt-2">2 hari yang lalu</div>
                        </div>
                        
                        <div class="border-b pb-4">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center space-x-2">
                                    <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                        <i class="fas fa-user text-sm"></i>
                                    </div>
                                    <span class="font-medium">Siti Nurhaliza</span>
                                </div>
                                <div class="flex text-yellow-400 text-sm">
                                    ${generateStars(4)}
                                </div>
                            </div>
                            <p class="text-gray-600">Kualitas OK, harga worth it. Recommended untuk yang butuh produk ini.</p>
                            <div class="text-xs text-gray-400 mt-2">5 hari yang lalu</div>
                        </div>
                    </div>
                </div>
            `;

  productModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Bind rating stars
  document.querySelectorAll(".rating-star").forEach((star) => {
    star.addEventListener("click", function () {
      const rating = this.dataset.rating;
      document.querySelectorAll(".rating-star").forEach((s, index) => {
        if (index < rating) {
          s.classList.remove("text-gray-300");
          s.classList.add("text-yellow-400");
        } else {
          s.classList.remove("text-yellow-400");
          s.classList.add("text-gray-300");
        }
      });
    });
  });
}

function closeModal() {
  productModal.classList.add("hidden");
  document.body.style.overflow = "auto";
}

// notifikasi
function showToast(message) {
  const toast = document.createElement("div");
  toast.className =
    "fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove("translate-x-full");
  }, 100);

  setTimeout(() => {
    toast.classList.add("translate-x-full");
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// load user data pakai localproduct
function loadUserData() {
  const savedProfile = localStorage.getItem("userProfile");
  if (savedProfile) {
    return JSON.parse(savedProfile);
  }
  return {
    wishlist: [],
  };
}

// Menyimpan data user ke localStorage
function saveUserData(userData) {
  localStorage.setItem("userProfile", JSON.stringify(userData));
}


// Create product card
function createProductCard(product) {
  const card = document.createElement("div");
  card.className =
    "product-card border rounded-lg overflow-hidden bg-white hover:shadow-lg transition-shadow";

  const userData = loadUserData();
  const isInWishlist = userData.wishlist.some((p) => p.id === product.id);

  card.innerHTML = `
        <div class="relative">
            <img src="${product.image}" alt="${product.title
    }" class="w-full h-48 object-cover" />
            <button class="wishlist-btn absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors" data-product-id="${product.id
    }">
                <i class="${isInWishlist ? "fas" : "far"} fa-heart ${isInWishlist ? "text-red-500" : "text-gray-600"
    }"></i>
            </button>
        </div>
        <div class="p-4">
            <h4 class="font-semibold text-gray-900 mb-2 line-clamp-2" title="${product.title
    }">
                ${product.title.length > 50
      ? product.title.substring(0, 50) + "..."
      : product.title
    }
            </h4>
            <p class="text-green-600 font-semibold mb-3">Rp ${product.price.toLocaleString(
      "id-ID"
    )}</p>
            <div class="flex gap-2">
                <button class="flex-1 bg-blue-700 text-white py-2 rounded-lg hover:bg-blue-800 transition-colors">
                    Beli Sekarang
                </button>
                <button class="flex-1 border border-blue-700 text-blue-700 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                    + Keranjang
                </button>
            </div>
        </div>
    `;

}
