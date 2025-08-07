
let products = [];
let currentProduct = null;
let currentRating = 0;
let filteredProducts = [];
let cart = [];

// Fetch products from API
async function fetchProducts() {
  try {
    console.log("Fetching products from API...");

    // Loading 
    const grid = document.getElementById("productsGrid");
    grid.innerHTML =
      '<div class="col-span-full text-center py-8"><i class="fas fa-spinner fa-spin text-2xl text-gray-500"></i><p class="mt-2 text-gray-500">Memuat produk dari API...</p></div>';

    const response = await fetch("https://fakestoreapi.com/products");

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("API Response:", data);


    products = data.map((product) => ({
      id: product.id,
      name: product.title,
      price: Math.round(product.price * 15000), //  ngerubah USD jadi IDR
      image: product.image,
      description: product.description,
      category: product.category,
      rating: product.rating ? product.rating.rate : 4.0,
      reviewCount: product.rating ? product.rating.count : 0,
      reviews: [],
    }));

    filteredProducts = [...products];
    displayProducts(products);
    console.log("Products loaded successfully:", products.length);

    // notifikasi sukses
    showNotification(`✅ ${products.length} produk berhasil dimuat dari API!`);
  } catch (error) {
    console.error("Error fetching products:", error);
    showNotification("❌ Gagal memuat dari API: " + error.message, "error");

    // Tampilkan pesan error di grid
    const grid = document.getElementById("productsGrid");
    grid.innerHTML = `
                    <div class="col-span-full text-center py-8">
                        <i class="fas fa-exclamation-triangle text-3xl text-red-500 mb-2"></i>
                        <p class="text-red-600 font-semibold">Gagal memuat produk dari API</p>
                        <p class="text-gray-500 text-sm mt-1">Error: ${error.message}</p>
                        <button onclick="fetchProducts()" class="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                            <i class="fas fa-redo mr-2"></i>Coba Lagi
                        </button>
                    </div>
                `;
  }
}

// Memuatnya
document.addEventListener("DOMContentLoaded", function () {
  console.log("Page loaded, initializing...");

  // Ambil keranjang dari localStorage
  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }

  updateCartCount();
  updateCartDisplay(); 

  fetchProducts();
});


// tampilan produknya
function displayProducts(productsToShow) {
  const grid = document.getElementById("productsGrid");

  if (productsToShow.length === 0) {
    grid.innerHTML =
      '<div class="col-span-full text-center py-8"><p class="text-gray-500">Tidak ada produk ditemukan</p></div>';
    return;
  }

  grid.innerHTML = "";

  productsToShow.forEach((product) => {
    const productCard = `
      <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative cursor-pointer" onclick="showProductDetail(${
        product.id
      })">
        <img src="${product.image}" alt="${
      product.name
    }" class="w-full h-48 object-cover" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        <div class="p-4">
          <h4 class="font-semibold text-sm mb-2 line-clamp-2 h-10">${
            product.name
          }</h4>
          <p class="text-green-600 font-bold text-lg">Rp ${product.price.toLocaleString(
            "id-ID"
          )}</p>
          <div class="flex items-center mt-2">
            <div class="flex items-center">
              ${generateStars(product.rating)}
            </div>
            <span class="text-gray-500 text-xs ml-1">(${
              product.reviewCount + product.reviews.length
            })</span>
          </div>
        </div>
        <button onclick="event.stopPropagation(); addToCart(products.find(p => p.id === ${
          product.id
        }))" class="absolute bottom-4 right-4 bg-green-600 text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-green-700 transition">
          <i class="fas fa-plus"></i>
        </button>
      </div>
    `;
    grid.innerHTML += productCard;
  });
}

// ngebuat rating bintang
function generateStars(rating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      stars += '<i class="fas fa-star text-yellow-400 text-xs"></i>';
    } else if (i - 0.5 <= rating) {
      stars += '<i class="fas fa-star-half-alt text-yellow-400 text-xs"></i>';
    } else {
      stars += '<i class="far fa-star text-gray-300 text-xs"></i>';
    }
  }
  return stars;
}

// memunculkan detail produk pake modal
function showProductDetail(productId) {
  currentProduct = products.find((p) => p.id === productId);
  if (!currentProduct) return;

  document.getElementById("modalProductImage").src = currentProduct.image;
  document.getElementById("modalProductName").textContent = currentProduct.name;
  document.getElementById(
    "modalProductPrice"
  ).textContent = `Rp ${currentProduct.price.toLocaleString("id-ID")}`;
  document.getElementById("modalProductDescription").textContent =
    currentProduct.description;

  // update rating bintang
  const ratingDiv = document.getElementById("modalProductRating");
  ratingDiv.innerHTML = generateStars(currentProduct.rating);
  document.getElementById("modalRatingCount").textContent = `(${
    currentProduct.reviewCount + currentProduct.reviews.length
  } ulasan)`;

  // Load reviews
  loadReviews();
  document.getElementById("productModal").classList.remove("hidden");
  document.getElementById("productModal").classList.add("flex");
}

// close detail produk modal
function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
  document.getElementById("productModal").classList.remove("flex");
  currentProduct = null;
  currentRating = 0;
  resetRatingInput();
}

// tambahkan ke keranjnag
function addToCartFromModal() {
  if (!currentProduct) return;
  addToCart(currentProduct);
}

// checkout/beli sekarang
function checkout() {
  const selectedCheckboxes = document.querySelectorAll(
    ".select-product:checked"
  );

  if (selectedCheckboxes.length === 0) {
    alert("Silakan pilih minimal satu produk untuk checkout.");
    return;
  }

  const selectedProducts = [];
  selectedCheckboxes.forEach((checkbox) => {
    const productId = parseInt(checkbox.getAttribute("data-id"));
    const product = cart.find((item) => item.id === productId);
    if (product) {
      selectedProducts.push(product);
    }
  });

  // nyimpan produk yang di ceklis doang
  localStorage.setItem("checkoutItems", JSON.stringify(selectedProducts));

  // mengarahkan ke halaman checkout
  window.location.href = "checkout_terbaru.html"; 
}



// tambahkan ke keranjang
function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart)); // <- Tambahkan ini

  updateCartDisplay();
  updateCartCount();
  showNotification(`${product.name} ditambahkan ke keranjang!`);
}

// checkout / beli sekarang langsung dari detail produk
function checkoutSingle() {
  if (!currentProduct) return;

  const checkoutData = [
    {
      id: currentProduct.id,
      title: currentProduct.name,
      price: currentProduct.price,
      image: currentProduct.image,
      quantity: 1,
    },
  ];

  localStorage.setItem("checkoutItems", JSON.stringify(checkoutData));
  window.location.href = "checkout_terbaru.html";
}


// ngeupdate tampilan produk di keranjang
function updateCartDisplay() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="text-gray-500 text-center">Keranjang kosong</p>';
    cartTotal.textContent = "Rp 0";
    checkoutBtn.disabled = true;
    return;
  }

  let total = 0;
  cartItems.innerHTML = "";

  cart.forEach((item) => {
    total += item.price * item.quantity;

    const cartItem = `
      <div class="flex items-center space-x-3 mb-4 p-3 border rounded-lg">
        <input type="checkbox" class="select-product" data-id="${
          item.id
        }" checked />
        <img src="${item.image}" alt="${
      item.name
    }" class="w-16 h-16 object-cover rounded">
        <div class="flex-1">
          <h5 class="font-medium text-sm">${item.name}</h5>
          <p class="text-green-600 font-semibold">Rp ${item.price.toLocaleString(
            "id-ID"
          )}</p>
          <div class="flex items-center mt-1">
            <button onclick="updateQuantity(${
              item.id
            }, -1)" class="text-gray-500 hover:text-red-500">
              <i class="fas fa-minus"></i>
            </button>
            <span class="mx-3 font-medium">${item.quantity}</span>
            <button onclick="updateQuantity(${
              item.id
            }, 1)" class="text-gray-500 hover:text-green-500">
              <i class="fas fa-plus"></i>
            </button>
            <button onclick="removeFromCart(${
              item.id
            })" class="ml-auto text-red-500 hover:text-red-700">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
    cartItems.innerHTML += cartItem;
  });

  // Tambahkan event listener ke semua checkbox setelah tampil
  setTimeout(() => {
    const checkboxes = document.querySelectorAll(".select-product");
    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", updateSelectedTotal);
    });

    updateSelectedTotal();
    setupSelectAllCheckbox(); 
  }, 0);
  checkoutBtn.disabled = false;
}

// ngeupdate quantitas produk di keranjang
function updateQuantity(productId, change) {
  const item = cart.find((item) => item.id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartDisplay();
      updateCartCount();
    }
  }
}

// hapus / remove produk dari keranjang
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartDisplay();
  updateCartCount();
}

// Hapus semua item dari keranjang
function clearCart() {
  const confirmClear = confirm(
    "Yakin ingin menghapus semua item dari keranjang?"
  );
  if (!confirmClear) return;

  cart = [];
  localStorage.removeItem("cart");
  updateCartDisplay();
  updateCartCount();
  showNotification("🗑️ Semua item di keranjang telah dihapus!");
}


// update jumlah item di keranjang
function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

// toggle sidebar keranjang
function toggleCart() {
  const sidebar = document.getElementById("cartSidebar");
  const overlay = document.getElementById("cartOverlay");

  sidebar.classList.toggle("translate-x-full");
  overlay.classList.toggle("hidden");

  if (!sidebar.classList.contains("translate-x-full")) {
    updateCartDisplay();
  }
}

// search produk
function searchProducts() {
  const query = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();

  if (query === "") {
    filteredProducts = [...products];
  } else {
    filteredProducts = products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  }

  displayProducts(filteredProducts);

  if (query !== "") {
    showNotification(
      `Ditemukan ${filteredProducts.length} produk untuk "${query}"`
    );
  }
}

// bisa klik enter buat search
document
  .getElementById("searchInput")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      searchProducts();
    }
  });

// filter dari kategori
function filterByCategory(category) {
  // reset search input
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("bg-green-600", "text-white");
    btn.classList.add("bg-gray-200", "text-gray-700");
  });
  event.target.classList.add("bg-green-600", "text-white");
  event.target.classList.remove("bg-gray-200", "text-gray-700");

  if (category === "all") {
    filteredProducts = [...products];
  } else {
    filteredProducts = products.filter(
      (product) => product.category === category
    );
  }

  displayProducts(filteredProducts);
  showNotification(
    `Filter: ${category === "all" ? "Semua Produk" : category} (${
      filteredProducts.length
    } produk)`
  );
}

// notidikasi untuk user
function showNotification(message, type = "success") {
  const notification = document.getElementById("notification");
  const notificationText = document.getElementById("notificationText");

  notificationText.textContent = message;

  if (type === "error") {
    notification.classList.remove("bg-green-600");
    notification.classList.add("bg-red-600");
  } else {
    notification.classList.remove("bg-red-600");
    notification.classList.add("bg-green-600");
  }

  // Show notification
  notification.classList.remove("translate-x-full");

  // menghilang setelah 2 detik
  setTimeout(() => {
    notification.classList.add("translate-x-full");
  }, 2000);
}

// fungsi dari rating sama review
function setRating(rating) {
  currentRating = rating;
  const stars = document.querySelectorAll("#ratingInput .rating-star");
  stars.forEach((star, index) => {
    if (index < rating) {
      star.classList.remove("text-gray-300");
      star.classList.add("text-yellow-400");
    } else {
      star.classList.remove("text-yellow-400");
      star.classList.add("text-gray-300");
    }
  });
}

// reset input rating
function resetRatingInput() {
  currentRating = 0;
  const stars = document.querySelectorAll("#ratingInput .rating-star");
  stars.forEach((star) => {
    star.classList.remove("text-yellow-400");
    star.classList.add("text-gray-300");
  });
  document.getElementById("reviewText").value = "";
}

function addReview() {
  if (!currentProduct || currentRating === 0) {
    alert("Silakan pilih rating terlebih dahulu!");
    return;
  }

  const reviewText = document.getElementById("reviewText").value.trim();
  if (!reviewText) {
    alert("Silakan tulis ulasan Anda!");
    return;
  }

  const newReview = {
    id: Date.now(),
    rating: currentRating,
    text: reviewText,
    author: "User",
    date: new Date().toLocaleDateString("id-ID"),
  };

  currentProduct.reviews.push(newReview);
  loadReviews();
  resetRatingInput();
  showNotification("Ulasan berhasil ditambahkan!");
}

function loadReviews() {
  if (!currentProduct) return;

  const reviewsList = document.getElementById("reviewsList");

  if (currentProduct.reviews.length === 0) {
    reviewsList.innerHTML =
      '<p class="text-gray-500 text-center">Belum ada ulasan</p>';
    return;
  }

  reviewsList.innerHTML = "";
  currentProduct.reviews.forEach((review) => {
    const reviewItem = `
                    <div class="border-b pb-4 mb-4 last:border-b-0">
                        <div class="flex items-center justify-between mb-2">
                            <div class="flex items-center">
                                <span class="font-medium mr-2">${
                                  review.author
                                }</span>
                                <div class="flex">
                                    ${generateStars(review.rating)}
                                </div>
                            </div>
                            <span class="text-gray-500 text-sm">${
                              review.date
                            }</span>
                        </div>
                        <p class="text-gray-700">${review.text}</p>
                    </div>
                `;
    reviewsList.innerHTML += reviewItem;
  });
}

const observer = new MutationObserver(() => {
  document.querySelectorAll("#productsGrid > div").forEach((card) => {
    card.classList.remove("bg-white");
    card.classList.add(
      "bg-gray-800",
      "text-white",
      "neon-border",
      "cursor-pointer",
      "transition-all",
      "duration-400",
      "ease-in-out"
    );
    const content = card.querySelector(".p-4");
    if (content && !content.querySelector(".product-desc")) {
      const title = content.querySelector("h4");
      const price = content.querySelector("p");
      if (title && price) {
        const desc = document.createElement("p");
        desc.className = "text-sm text-gray-300 mt-1 line-clamp-2 product-desc";
        desc.innerText = title.innerText;
        content.insertBefore(desc, price);
      }
    }
  });
});
observer.observe(document.getElementById("productsGrid"), { childList: true });

function updateSelectedTotal() {
  const checkboxes = document.querySelectorAll(".select-product");
  let total = 0;

  checkboxes.forEach((checkbox) => {
    if (checkbox.checked) {
      const productId = parseInt(checkbox.getAttribute("data-id"));
      const item = cart.find((item) => item.id === productId);
      if (item) {
        total += item.price * item.quantity;
      }
    }
  });

  const cartTotal = document.getElementById("cartTotal");
  if (cartTotal) {
    cartTotal.textContent = `Rp ${total.toLocaleString("id-ID")}`;
  }
}

function setupSelectAllCheckbox() {
  const selectAll = document.getElementById("selectAllCheckbox");
  const itemCheckboxes = document.querySelectorAll(".select-product");

  // Saat klik "Pilih Semua"
  selectAll.addEventListener("change", () => {
    itemCheckboxes.forEach((checkbox) => {
      checkbox.checked = selectAll.checked;
    });
    updateSelectedTotal();
  });

  // Cek apakah semua dicentang atau tidak
  itemCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const allChecked = [...itemCheckboxes].every((cb) => cb.checked);
      selectAll.checked = allChecked;
      updateSelectedTotal();
    });
  });

  // Set kondisi awal
  const allChecked = [...itemCheckboxes].every((cb) => cb.checked);
  selectAll.checked = allChecked;
}

