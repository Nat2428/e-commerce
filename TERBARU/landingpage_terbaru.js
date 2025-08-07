// Fetch and display products
async function loadProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products?limit=3");
    const products = await response.json();
    const productsContainer = document.getElementById("products");

    productsContainer.innerHTML = products
      .map(
        (product) => `
                <div class="bg-dark-gray rounded-2xl overflow-hidden card-hover border border-neon-green/20">
                    <div class="aspect-square bg-white p-4">
                        <img src="${product.image}" alt="${
          product.title
        }" class="w-full h-full object-contain">
                    </div>
                    <div class="p-6">
                        <div class="flex items-start justify-between mb-2">
                            <h3 class="text-lg font-semibold text-white line-clamp-2 flex-1">${
                              product.title
                            }</h3>
                            <div class="flex items-center ml-2">
                                <span class="text-yellow-400">⭐</span>
                                <span class="text-sm text-gray-300 ml-1">${
                                  product.rating.rate
                                }</span>
                            </div>
                        </div>
                        <p class="text-gray-400 text-sm mb-4 line-clamp-2">${
                          product.description
                        }</p>
                        <div class="flex items-center justify-between">
                            <div>
                                <span class="text-2xl font-bold text-neon-green">$${
                                  product.price
                                }</span>
                                <span class="text-sm text-gray-400 line-through ml-2">$${(
                                  product.price * 1.5
                                ).toFixed(2)}</span>
                            </div>
<button class="beli-sekarang bg-neon-green text-dark-gray px-4 py-2 rounded-full font-semibold hover:bg-neon-green/80 transition-all duration-300 text-sm">
  Beli Sekarang
</button>

                        </div>
                    </div>
                </div>
            `
      )
      .join("");
  } catch (error) {
    console.error("Error loading products:", error);
    document.getElementById("products").innerHTML = `
                <div class="col-span-3 text-center text-gray-400">
                    <p>Maaf, produk sedang tidak bisa dimuat. Coba lagi nanti ya!</p>
                </div>
            `;
  }
}

// Countdown timer
function updateCountdown() {
  const countdownElement = document.getElementById("countdown");
  let hours = 5;
  let minutes = 23;
  let seconds = 45;

  setInterval(() => {
    seconds--;
    if (seconds < 0) {
      seconds = 59;
      minutes--;
      if (minutes < 0) {
        minutes = 59;
        hours--;
        if (hours < 0) {
          hours = 23;
        }
      }
    }

    const formattedTime = `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    countdownElement.textContent = formattedTime;
  }, 1000);
}

// buat smooth scroll
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

// Initialize everything when page loads
document.addEventListener("DOMContentLoaded", function () {
  loadProducts();
  updateCountdown();
});

document.querySelectorAll(".goToLogin").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.location.href = "login.html";
  });
});

document.addEventListener("click", function (e) {
  if (e.target && e.target.classList.contains("beli-sekarang")) {
    window.location.href = "login.html";
  }
});
