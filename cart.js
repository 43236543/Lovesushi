// Количество палочек
function getSticksQuantity() {
    const quantity = localStorage.getItem("lavsushiSticks");

    if (quantity === null) {
        localStorage.setItem("lavsushiSticks", "3");
        return 3;
    }

    return Number(quantity);
}

// Получение корзины из localStorage
function getCart() {
    return JSON.parse(localStorage.getItem("lavsushiCart")) || [];
}

// Сохранение корзину
function saveCart(cart) {
    localStorage.setItem("lavsushiCart", JSON.stringify(cart));
}

// Обновление суммы и количество в шапке
function updateCartHeader() {
    const cart = getCart();

    let count = 0;
    let total = 0;

    cart.forEach(function(item) {
        count += item.quantity;
        total += item.price * item.quantity;
    });

    document.querySelector(".cart-text").textContent =
        "Корзина: " + total + " ₽";

    document.querySelector(".cart-button > span:last-child").textContent =
        count;
}

// Отображение товаров в корзине
function renderCart() {
    const cart = getCart();
    const cartItems = document.querySelector("#cart-items");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Ваша корзина пока пуста.</p>";
    }

    cart.forEach(function(item) {
        const product = document.createElement("div");

        product.classList.add("cart-product");
        product.dataset.productId = item.id;

        product.innerHTML = `
            <img src="${item.image}" alt="${item.name}">

            <div class="cart-product-info">
                <h3>${item.name}</h3>
                <p>Роллы ${item.weight}</p>
                <div class="product-price">${item.price} ₽</div>
            </div>

            <div class="quantity">
                <button type="button" class="quantity-minus">−</button>
                <span class="quantity-value">${item.quantity}</span>
                <button type="button" class="quantity-plus">+</button>
            </div>

            <div class="product-total">
                ${item.price * item.quantity} ₽
            </div>
        `;

        cartItems.append(product);
    });

    // Добавление палочек
    const sticks = document.createElement("div");

    sticks.classList.add("cart-product", "sticks-product");
    sticks.dataset.productId = "sticks";

    sticks.innerHTML = `
        <div class="cart-product-info">
            <h3>Палочки</h3>
            <div class="product-price">0 ₽</div>
        </div>

        <div class="quantity">
            <button type="button" class="quantity-minus">−</button>
            <span class="quantity-value">${getSticksQuantity()}</span>
            <button type="button" class="quantity-plus">+</button>
        </div>

        <div class="product-total">0 ₽</div>
    `;

    cartItems.append(sticks);

    updateTotals();
    updateCartHeader();
}

// Пересчитать стоимость товаров
function updateTotals() {
    const cart = getCart();

    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    const deliveryType = document.querySelector(
        'input[name="delivery"]:checked'
    ).value;

    // Скидка за самовывоз
    let pickupDiscount = 0;

    if (deliveryType === "pickup") {
        pickupDiscount = Math.round(total * 0.2);
    }

    // Проверка промокода
    const promoInput = document.querySelector("#promo-input");
    const promoMessage = document.querySelector("#promo-message");

    const promoCode = promoInput.value.trim().toUpperCase();

    let promoDiscount = 0;

    if (promoCode === "LOVE22") {
        promoDiscount = Math.round(total * 0.1);
        promoMessage.textContent = "Промокод успешно применён!";
        promoMessage.style.color = "green";
    } else if (promoCode !== "") {
        promoMessage.textContent = "Такого промокода не существует.";
        promoMessage.style.color = "red";
    } else {
        promoMessage.textContent = "";
    }

    // Стоимость доставки
    let deliveryPrice = 0;

    if (deliveryType === "delivery" && total <= 700) {
        deliveryPrice = 300;
    }

    // Итоговая сумма
    const finalTotal = total - pickupDiscount -
        promoDiscount + deliveryPrice;

    document.querySelector("#products-total").textContent =
        total + " ₽";

    document.querySelector("#final-total").textContent =
        finalTotal + " ₽";

    document.querySelector("#pickup-discount").textContent =
        "- " + pickupDiscount + " ₽";

    document.querySelector("#pickup-discount-row").style.display =
        deliveryType === "pickup" ? "flex" : "none";

    document.querySelector("#promo-total").textContent =
        "- " + promoDiscount + " ₽";

    document.querySelector("#delivery-price").textContent =
        deliveryType === "pickup"
            ? "Самовывоз"
            : deliveryPrice === 0 ? "Бесплатно" : deliveryPrice + " ₽";
}

// Изменение количества товаров
document.querySelector("#cart-items").addEventListener("click", function(event) {
    const product = event.target.closest(".cart-product");

    if (!product) {
        return;
    }

    // Если нажали на кнопки палочек
    if (product.dataset.productId === "sticks") {
        let quantity = getSticksQuantity();

        if (event.target.classList.contains("quantity-plus")) {
            quantity++;
        }

        if (event.target.classList.contains("quantity-minus")) {
            quantity--;

            if (quantity < 1) {
                quantity = 1;
            }
        }

        localStorage.setItem("lavsushiSticks", quantity);
        renderCart();
        return;
    }

    // Если нажали на кнопки блюда
    const productId = product.dataset.productId;
    const cart = getCart();

    const item = cart.find(function(item) {
        return item.id === productId;
    });

    if (!item) {
        return;
    }

    if (event.target.classList.contains("quantity-plus")) {
        item.quantity++;
    }

    if (event.target.classList.contains("quantity-minus")) {
        item.quantity--;

        if (item.quantity <= 0) {
            const index = cart.indexOf(item);
            cart.splice(index, 1);
        }
    }

    saveCart(cart);
    renderCart();
});

// Переключение доставки и самовывоза
const deliveryOptions = document.querySelectorAll(
    'input[name="delivery"]'
);

const deliveryFields = document.querySelector(".delivery-fields");
const pickupFields = document.querySelector(".pickup-fields");

function updateDeliveryFields() {
    const selectedDelivery = document.querySelector(
        'input[name="delivery"]:checked'
    ).value;

    const streetInput = document.querySelector("#street");

    if (selectedDelivery === "delivery") {
        deliveryFields.style.display = "block";
        pickupFields.style.display = "none";

        streetInput.required = true;
    } else {
        deliveryFields.style.display = "none";
        pickupFields.style.display = "block";

        streetInput.required = false;
    }

    updateTotals();
}

// Наблюдение за переключением
deliveryOptions.forEach(function(option) {
    option.addEventListener("change", updateDeliveryFields);
});

// Правильное отображение при открытии страницы
updateDeliveryFields();

// Очистка корзины
document.querySelector(".clear-cart").addEventListener("click", function() {
    saveCart([]);
    renderCart();
});

// Первоначальное отображение корзины
renderCart();

// Проверка промокода при вводе
document.querySelector("#promo-input").addEventListener("input", function() {
    updateTotals();
});


const orderForm = document.querySelector("#order-form");

orderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const cart = getCart();

    // Проверка, есть ли товары
    if (cart.length === 0) {
        alert("Добавьте товары в корзину перед оформлением заказа.");
        return;
    }

    // Проверка заполнение полей
    if (!orderForm.reportValidity()) {
        return;
    }

    // Оформление заказа
    alert("Спасибо за заказ! Ваш заказ успешно оформлен.");

    // Очищение корзины
    saveCart([]);

    // Возвращение формы в начальное состояние
    orderForm.reset();

    // Обновление отображение
    updateDeliveryFields();
    renderCart();
});

