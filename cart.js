// Class untuk mengelola keranjang belanja
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
        this.updateCartCount();
    }

    // Menambahkan produk ke keranjang
    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Produk ditambahkan ke keranjang');
    }

    // Menghapus produk dari keranjang
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Produk dihapus dari keranjang');
    }

    // Mengupdate jumlah produk
    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveCart();
            }
        }
    }

    // Menghitung total harga
    calculateTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Menyimpan keranjang ke localStorage
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    // Mengupdate jumlah item di icon keranjang
    updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            const totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    // Menampilkan notifikasi
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Menampilkan modal keranjang
    showCartModal() {
        const modal = document.createElement('div');
        modal.className = 'cart-modal';
        modal.innerHTML = `
            <div class="cart-modal-content">
                <div class="cart-modal-header">
                    <h2>Keranjang Belanja</h2>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="cart-items">
                    ${this.items.length === 0 ? '<p>Keranjang kosong</p>' : ''}
                    ${this.items.map(item => `
                        <div class="cart-item">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="cart-item-details">
                                <h3>${item.name}</h3>
                                <p>Rp ${item.price.toLocaleString()}</p>
                                <div class="quantity-controls">
                                    <button class="decrease-quantity" data-id="${item.id}">-</button>
                                    <span class="quantity">${item.quantity}</span>
                                    <button class="increase-quantity" data-id="${item.id}">+</button>
                                </div>
                            </div>
                            <button class="remove-item" data-id="${item.id}">&times;</button>
                        </div>
                    `).join('')}
                </div>
                <div class="cart-total">
                    <h3>Total: Rp ${this.calculateTotal().toLocaleString()}</h3>
                </div>
                <div class="cart-actions">
                    <button class="checkout-btn">Checkout</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.setupCartModalEvents(modal);
    }

    // Setup event listeners untuk modal keranjang
    setupCartModalEvents(modal) {
        const closeBtn = modal.querySelector('.close-modal');
        const decreaseBtns = modal.querySelectorAll('.decrease-quantity');
        const increaseBtns = modal.querySelectorAll('.increase-quantity');
        const removeBtns = modal.querySelectorAll('.remove-item');
        const checkoutBtn = modal.querySelector('.checkout-btn');

        closeBtn.addEventListener('click', () => {
            modal.classList.add('fade-out');
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
        });

        decreaseBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = this.items.find(item => item.id === id);
                if (item) {
                    this.updateQuantity(id, item.quantity - 1);
                    this.showCartModal();
                }
            });
        });

        increaseBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = this.items.find(item => item.id === id);
                if (item) {
                    this.updateQuantity(id, item.quantity + 1);
                    this.showCartModal();
                }
            });
        });

        removeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.removeItem(id);
                this.showCartModal();
            });
        });

        checkoutBtn.addEventListener('click', () => {
            if (this.items.length > 0) {
                alert('Terima kasih atas pembelian Anda!');
                this.items = [];
                this.saveCart();
                this.updateCartCount();
                modal.classList.add('fade-out');
                setTimeout(() => {
                    document.body.removeChild(modal);
                }, 300);
            }
        });
    }

    // Tambahkan di class Cart
    searchProducts(query) {
        const products = document.querySelectorAll('.produk-item');
        products.forEach(product => {
            const name = product.querySelector('h3').textContent.toLowerCase();
            const description = product.querySelector('p').textContent.toLowerCase();
            if (name.includes(query.toLowerCase()) || description.includes(query.toLowerCase())) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    }

    // Tambahkan di class Cart
    filterProducts(category) {
        const products = document.querySelectorAll('.produk-item');
        products.forEach(product => {
            if (category === 'all' || product.dataset.category === category) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    }

    // Tambahkan di class Cart
    sortProducts(sortBy) {
        const productList = document.querySelector('.produk-list');
        const products = Array.from(productList.querySelectorAll('.produk-item'));
        
        products.sort((a, b) => {
            const priceA = parseInt(a.querySelector('p:last-of-type').textContent.replace('Harga: Rp ', '').replace('.', ''));
            const priceB = parseInt(b.querySelector('p:last-of-type').textContent.replace('Harga: Rp ', '').replace('.', ''));
            
            if (sortBy === 'price-asc') return priceA - priceB;
            if (sortBy === 'price-desc') return priceB - priceA;
            return 0;
        });
        
        products.forEach(product => productList.appendChild(product));
    }

    // Tambahkan di class Cart
    applyDiscount(code) {
        const discounts = {
            'WELCOME10': 0.1,  // 10% discount
            'HIDRO20': 0.2,    // 20% discount
            'SPECIAL30': 0.3   // 30% discount
        };

        if (discounts[code]) {
            const discount = this.calculateTotal() * discounts[code];
            return {
                discount: discount,
                total: this.calculateTotal() - discount
            };
        }
        return null;
    }

    // Tambahkan di class Cart
    calculateShipping(zipCode) {
        const shippingRates = {
            '10000': 15000,  // Jakarta
            '40000': 20000,  // Bandung
            '50000': 25000,  // Surabaya
            'default': 30000 // Lainnya
        };

        return shippingRates[zipCode] || shippingRates['default'];
    }
}

// Inisialisasi keranjang
const cart = new Cart();

// Event listener untuk tombol "Add to Cart"
document.addEventListener('DOMContentLoaded', () => {
    const addToCartButtons = document.querySelectorAll('.produk-item button');
    const cartIcon = document.querySelector('.cart-icon');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const productItem = e.target.closest('.produk-item');
            const product = {
                id: productItem.dataset.id,
                name: productItem.querySelector('h3').textContent,
                price: parseInt(productItem.querySelector('p:last-of-type').textContent.replace('Harga: Rp ', '').replace('.', '')),
                image: productItem.querySelector('img').src
            };
            cart.addItem(product);
        });
    });

    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            cart.showCartModal();
        });
    }
});

// Tambahkan di class Cart
class Wishlist {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('wishlist')) || [];
    }

    addToWishlist(product) {
        if (!this.items.find(item => item.id === product.id)) {
            this.items.push(product);
            this.saveWishlist();
            this.showNotification('Produk ditambahkan ke wishlist');
        }
    }

    removeFromWishlist(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveWishlist();
        this.showNotification('Produk dihapus dari wishlist');
    }

    saveWishlist() {
        localStorage.setItem('wishlist', JSON.stringify(this.items));
    }
}

// Tambahkan di class Cart
class PurchaseHistory {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('purchaseHistory')) || [];
    }

    addPurchase(items, total) {
        this.history.push({
            date: new Date().toISOString(),
            items: items,
            total: total
        });
        this.saveHistory();
    }

    getHistory() {
        return this.history;
    }

    saveHistory() {
        localStorage.setItem('purchaseHistory', JSON.stringify(this.history));
    }
}

// Tambahkan di class Cart
class ReviewSystem {
    constructor() {
        this.reviews = JSON.parse(localStorage.getItem('reviews')) || {};
    }

    addReview(productId, rating, comment) {
        if (!this.reviews[productId]) {
            this.reviews[productId] = [];
        }
        
        this.reviews[productId].push({
            rating: rating,
            comment: comment,
            date: new Date().toISOString()
        });
        
        this.saveReviews();
    }

    getAverageRating(productId) {
        if (!this.reviews[productId]) return 0;
        const ratings = this.reviews[productId].map(review => review.rating);
        return ratings.reduce((a, b) => a + b, 0) / ratings.length;
    }

    saveReviews() {
        localStorage.setItem('reviews', JSON.stringify(this.reviews));
    }
} 