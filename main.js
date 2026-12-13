// Фильтрация, поиск и сортировка
const categories = document.querySelectorAll(".category-item");
const products = document.querySelectorAll(".product");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const productsContainer = document.querySelector(".products");

let selectedCategory = "all";

const originalProducts = Array.from(products);

const noResults = document.createElement("p");
noResults.textContent = "По вашему запросу ничего не найдено.";
noResults.style.display = "none";
productsContainer.append(noResults);

// Поиск и категории
function filterProducts() {
    const searchText = searchInput.value.toLowerCase();
    let visibleProducts = 0;

    products.forEach(function(product) {
        const productCategory = product.dataset.category;
        const productText = product.textContent.toLowerCase();

        const categoryMatches =
            selectedCategory === "all" ||
            selectedCategory === productCategory;

        const searchMatches = productText.includes(searchText);

        if (categoryMatches && searchMatches) {
            product.style.display = "";
            visibleProducts++;
        } else {
            product.style.display = "none";
        }
    });

    noResults.style.display = visibleProducts === 0 ? "block" : "none";
}


categories.forEach(function(category) {
    category.addEventListener("click", function() {
        selectedCategory = category.dataset.category;

        categories.forEach(function(item) {
            item.classList.remove("active");
        });

        category.classList.add("active");
        filterProducts();
    });
});


searchInput.addEventListener("input", filterProducts);


// Сортировка
function sortProducts() {
    const sortValue = sortSelect.value;
    const sortedProducts = [...originalProducts];

    if (sortValue === "cheap") {
        sortedProducts.sort(function(a, b) {
            const priceA = Number(a.querySelector(".product-bottom b").textContent.replace(/\D/g, ""));
            const priceB = Number(b.querySelector(".product-bottom b").textContent.replace(/\D/g, ""));
            return priceA - priceB;
        });
    }

    if (sortValue === "expensive") {
        sortedProducts.sort(function(a, b) {
            const priceA = Number(a.querySelector(".product-bottom b").textContent.replace(/\D/g, ""));
            const priceB = Number(b.querySelector(".product-bottom b").textContent.replace(/\D/g, ""));
            return priceB - priceA;
        });
    }

    sortedProducts.forEach(function(product) {
        productsContainer.insertBefore(product, noResults);
    });

    filterProducts();
}

sortSelect.addEventListener("change", sortProducts);


// Работа с корзиной
function getCart() {
    return JSON.parse(localStorage.getItem("lavsushiCart")) || [];
}


function saveCart(cart) {
    localStorage.setItem("lavsushiCart", JSON.stringify(cart));
    updateCartHeader();
}


function updateCartHeader() {
    const cart = getCart();

    let count = 0;
    let total = 0;

    cart.forEach(function(item) {
        count += item.quantity;
        total += item.price * item.quantity;
    });

    const cartText = document.querySelector(".cart-text");
    const cartCount = document.querySelector(".cart-button > span:last-child");

    if (cartText) {
        cartText.textContent = "Корзина: " + total + " ₽";
    }

    if (cartCount) {
        cartCount.textContent = count;
    }
}


function addToCart(product) {
    const cart = getCart();

    const existingProduct = cart.find(function(item) {
        return item.id === product.id;
    });

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        product.quantity = 1;
        cart.push(product);
    }

    saveCart(cart);
}


// Кнопки "+" у блюд
products.forEach(function(product) {
    const button = product.querySelector(".product-bottom button");

    button.addEventListener("click", function() {
        const item = {
            id: product.dataset.id,
            name: product.querySelector("h3").textContent,
            image: product.querySelector("img").getAttribute("src"),
            weight: product.querySelector(".product-weight").textContent,
            price: Number(product.querySelector(".product-bottom b").textContent.replace(/\D/g, ""))
        };

        addToCart(item);
    });
});


// Кнопка "Выбрать сет"
const setButton = document.querySelector(".hero-buttons .button");

setButton.addEventListener("click", function() {
    const setProduct = originalProducts.find(function(product) {
        return product.dataset.id === "love-story";
    });

    if (setProduct) {
        const item = {
            id: setProduct.dataset.id,
            name: setProduct.querySelector("h3").textContent,
            image: setProduct.querySelector("img").getAttribute("src"),
            weight: setProduct.querySelector(".product-weight").textContent,
            price: Number(setProduct.querySelector(".product-bottom b").textContent.replace(/\D/g, ""))
        };

        addToCart(item);
    }
});


// Обновление корзины при открытии страницы
updateCartHeader();
