document.addEventListener("DOMContentLoaded", () => {
  const productList = document.getElementById("product-list");

  fetch("https://fakestoreapi.com/products?limit=3") // ganti sama API lo sendiri nanti
    .then((res) => res.json())
    .then((products) => {
      products.forEach((product) => {
        const productCard = document.createElement("div");
        productCard.className =
          "bg-gray-100 p-4 rounded shadow hover:shadow-lg transition";

        productCard.innerHTML = `
              <img src="${product.image}" alt="${product.title}" class="h-48 w-full object-contain mb-4">
              <h3 class="text-lg font-semibold mb-2">${product.title}</h3>
              <p class="text-indigo-600 font-bold mb-2">$${product.price}</p>
              <button class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Beli Sekarang</button>
            `;

        productList.appendChild(productCard);
      });
    })
    .catch((err) => {
      productList.innerHTML =
        "<p class='text-red-500'>Gagal memuat produk.</p>";
      console.error(err);
    });
});

// Inisialisasi keranjang belanja
let cart = JSON.parse(localStorage.getItem('cart')) || [];
updateCartCounter();

// Fungsi untuk menambah item ke keranjang
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    // Simpan ke localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCounter();
}

// Update tampilan counter keranjang
function updateCartCounter() {
    const counter = document.getElementById('cart-counter');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    counter.textContent = totalItems;
}

// Event listener untuk tombol keranjang
document.getElementById('cart-button').addEventListener('click', () => {
    // Tampilkan modal atau navigasi ke halaman keranjang
    alert('Fitur keranjang belanja akan segera hadir!');
});

// Modifikasi fungsi renderProduct untuk menambahkan tombol "Tambah ke Keranjang"
function renderProduct(product) {
    const productElement = document.createElement('div');
    productElement.className = 'bg-white p-4 rounded-lg shadow';
    productElement.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded mb-4">
        <h3 class="text-lg font-semibold mb-2">${product.name}</h3>
        <p class="text-gray-600 mb-2">${product.description}</p>
        <div class="flex justify-between items-center">
            <span class="text-lg font-bold text-indigo-600">Rp ${product.price.toLocaleString()}</span>
            <button onclick="addToCart(${JSON.stringify(product)})" 
                    class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition">
                Tambah ke Keranjang
            </button>
        </div>
    `;
    return productElement;
}
