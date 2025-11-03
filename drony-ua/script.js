/* ---------- NAV TOGGLE ---------- */
const toggle = document.querySelector('.nav__toggle');
const navList = document.querySelector('.nav__list');
toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    navList.classList.toggle('open');
});

/* ---------- COUNTERS ---------- */
const counters = document.querySelectorAll('.counter');
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const target = +el.dataset.target;
            const step = target / 120;
            let current = 0;
            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    el.textContent = target;
                    clearInterval(timer);
                } else {
                    el.textContent = Math.floor(current);
                }
            }, 16);
            observer.unobserve(el);
        }
    });
}, {threshold: 0.6});
counters.forEach(c => observer.observe(c));

/* ---------- MODAL & PRODUCT DETAILS ---------- */
function openModal(product = null) {
    const modal = document.getElementById('modal');
    if (product) {
        document.getElementById('modalBody').innerHTML = `
            <img src="${product.img}" alt="${product.name}" style="width:100%;border-radius:1rem;">
            <h3>${product.name}</h3>
            <p>${product.desc}</p>
            <p>Ціна: ${product.price} грн</p>
            <button class="add-to-cart" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">Додати в кошик</button>
        `;
    }
    modal.style.display = 'block';
}
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => {
        const product = JSON.parse(card.dataset.product);
        openModal(product);
    });
});
document.querySelectorAll('.modal__close').forEach(close => {
    close.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    });
});
window.onclick = (e) => {
    if (e.target.classList.contains('modal')) e.target.style.display = 'none';
};

/* ---------- CART ---------- */
let cart = JSON.parse(localStorage.getItem('cart')) || [];
updateCart();

function addToCart(product) {
    cart.push(product);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    alert('Додано в кошик!');
}

function updateCart() {
    document.getElementById('cartCount').textContent = cart.length;
    document.getElementById('cartTotalItems').textContent = cart.length;
    const cartItems = document.getElementById('cartItems');
    const total = cart.reduce((sum, p) => sum + p.price, 0);
    document.getElementById('cartTotal').textContent = total;
    cartItems.innerHTML = cart.map((p, i) => `<div>${p.name} - ${p.price} грн <button onclick="removeFromCart(${i})">Видалити</button></div>`).join('');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
}

function toggleCart() {
    document.getElementById('cartModal').style.display = 'block';
}

function checkout() {
    if (cart.length === 0) return alert('Кошик порожній');
    alert('Замовлення оформлено! Ми зв\'яжемося.');
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    document.getElementById('cartModal').style.display = 'none';
}

/* ---------- FORM ---------- */
const form = document.getElementById('contactForm');
const msg = document.getElementById('formMessage');
form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) {
        msg.textContent = 'Заповніть усі поля коректно';
        msg.style.color = '#ff6b6b';
        msg.hidden = false;
        return;
    }
    const data = new FormData(form);
    try {
        const resp = await fetch('https://formspree.io/f/your-form-id', {
            method: 'POST',
            body: data,
            headers: { 'Accept': 'application/json' }
        });
        if (resp.ok) {
            msg.textContent = 'Дякуємо! Ми зв’яжемося з вами.';
            msg.style.color = '#00ff88';
            form.reset();
        } else throw new Error();
    } catch {
        msg.textContent = 'Помилка. Спробуйте ще раз.';
        msg.style.color = '#ff6b6b';
    }
    msg.hidden = false;
});

/* ---------- SMOOTH SCROLL ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        target.scrollIntoView({behavior:'smooth'});
        if (navList.classList.contains('open')) {
            navList.classList.remove('open');
            toggle.setAttribute('aria-expanded', false);
        }
    });
});