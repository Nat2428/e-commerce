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
