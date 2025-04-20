// Konfigurasi API
const API_BASE_URL = '/api';
let cart = [];

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-md shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        'bg-blue-500'
    } text-white`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Format Number
function formatNumber(number) {
    return new Intl.NumberFormat('id-ID').format(number);
}

// Format Price
function formatPrice(price) {
    return `Rp ${formatNumber(price)}`;
}

// Fungsi untuk tracking events
function trackProductView(productId, productName) {
    try {
        if (typeof gtag === 'function') {
            gtag('event', 'view_item', {
                'items': [{
                    'id': productId,
                    'name': productName
                }]
            });
        }
        if (typeof fbq === 'function') {
            fbq('track', 'ViewContent', {
                content_name: productName,
                content_ids: [productId]
            });
        }
    } catch (error) {
        console.error('Error tracking product view:', error);
    }
}

function trackAddToCart(productId, productName, price) {
    try {
        if (typeof gtag === 'function') {
            gtag('event', 'add_to_cart', {
                'items': [{
                    'id': productId,
                    'name': productName,
                    'price': price
                }]
            });
        }
        if (typeof fbq === 'function') {
            fbq('track', 'AddToCart', {
                content_name: productName,
                content_ids: [productId],
                value: price
            });
        }
    } catch (error) {
        console.error('Error tracking add to cart:', error);
    }
}

function trackCheckout(orderId, total) {
    try {
        if (typeof gtag === 'function') {
            gtag('event', 'begin_checkout', {
                'transaction_id': orderId,
                'value': total
            });
        }
        if (typeof fbq === 'function') {
            fbq('track', 'InitiateCheckout', {
                value: total,
                currency: 'IDR'
            });
        }
    } catch (error) {
        console.error('Error tracking checkout:', error);
    }
}

function trackPurchase(orderId, total, items) {
    try {
        if (typeof gtag === 'function') {
            gtag('event', 'purchase', {
                'transaction_id': orderId,
                'value': total,
                'items': items
            });
        }
        if (typeof fbq === 'function') {
            fbq('track', 'Purchase', {
                value: total,
                currency: 'IDR',
                content_ids: items.map(item => item.id)
            });
        }
    } catch (error) {
        console.error('Error tracking purchase:', error);
    }
}

// Fungsi untuk memuat produk
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
            throw new Error('Gagal memuat produk');
        }
        const products = await response.json();
        
        const productList = document.querySelector('.produk-list');
        if (!productList) {
            throw new Error('Element produk-list tidak ditemukan');
        }
        
        productList.innerHTML = products.map(product => `
            <div class="bg-white rounded-lg shadow hover:shadow-lg transition flex flex-col">
                <a class="block overflow-hidden rounded-t-lg" href="#" onclick="trackProductView('${product._id}', '${product.name}')">
                    <img alt="${product.name}" class="w-full h-48 object-contain" src="${product.image}"/>
                </a>
                <div class="p-4 flex flex-col flex-grow">
                    <h3 class="text-gray-900 font-semibold text-sm mb-1 line-clamp-2">${product.name}</h3>
                    <div class="flex items-center mb-2">
                        <div class="text-yellow-400 flex space-x-1">
                            ${Array(5).fill().map((_, i) => {
                                const rating = product.rating || 0;
                                if (i + 0.5 <= rating) return '<i class="fas fa-star"></i>';
                                if (i < rating) return '<i class="fas fa-star-half-alt"></i>';
                                return '<i class="far fa-star"></i>';
                            }).join('')}
                        </div>
                        <span class="text-gray-600 text-xs ml-2">(${product.reviews || 0})</span>
                    </div>
                    <div class="mt-auto">
                        <span class="text-green-700 font-bold text-lg">${formatPrice(product.price)}</span>
                        ${product.oldPrice ? `<span class="text-sm text-gray-600 line-through ml-2">${formatPrice(product.oldPrice)}</span>` : ''}
                    </div>
                    <button class="mt-3 w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-md text-sm font-semibold transition"
                            onclick="addToCart('${product._id}', '${product.name}', ${product.price})">
                        Tambah ke Keranjang
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        showNotification('Gagal memuat produk', 'error');
    }
}

// Fungsi untuk menambah produk ke keranjang
async function addToCart(productId, productName, price) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity: 1 })
        });

        if (!response.ok) {
            throw new Error('Gagal menambah ke keranjang');
        }

        const result = await response.json();
        updateCartCount(result.cartCount);
        trackAddToCart(productId, productName, price);
        showNotification('Produk ditambahkan ke keranjang', 'success');
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Gagal menambah ke keranjang', 'error');
    }
}

// Fungsi untuk mengupdate jumlah item di keranjang
function updateCartCount(count) {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = count;
    }
}

// Fungsi untuk memuat item keranjang
async function loadCartItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/cart`);
        const cart = await response.json();
        
        const cartItems = document.querySelector('.cart-items');
        cartItems.innerHTML = cart.items.map(item => `
            <div class="flex items-center justify-between py-4 border-b">
                <div class="flex items-center space-x-4">
                    <img src="${item.product.image}" alt="${item.product.name}" class="w-16 h-16 object-contain"/>
                    <div>
                        <h4 class="text-gray-900 font-semibold">${item.product.name}</h4>
                        <p class="text-green-700 font-bold">${formatPrice(item.product.price)}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-4">
                    <div class="flex items-center space-x-2">
                        <button onclick="updateQuantity('${item.product._id}', ${item.quantity - 1})" 
                                class="text-gray-600 hover:text-green-700">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="text-gray-900">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.product._id}', ${item.quantity + 1})"
                                class="text-gray-600 hover:text-green-700">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button onclick="removeFromCart('${item.product._id}')"
                            class="text-red-500 hover:text-red-700">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        updateCartCount(cart.totalItems);
        updateCartTotal(cart.total);
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Fungsi untuk memperbarui jumlah item di keranjang
async function updateQuantity(productId, newQuantity) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity: newQuantity })
        });
        
        if (response.ok) {
            loadCartItems();
        }
    } catch (error) {
        showNotification('Gagal memperbarui jumlah produk', 'error');
        console.error('Error updating quantity:', error);
    }
}

// Fungsi untuk menghapus item dari keranjang
async function removeFromCart(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/remove`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId })
        });
        
        if (response.ok) {
            loadCartItems();
            showNotification('Produk berhasil dihapus dari keranjang');
        }
    } catch (error) {
        showNotification('Gagal menghapus produk', 'error');
        console.error('Error removing from cart:', error);
    }
}

// Fungsi untuk menangani form kontak
document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        message: document.getElementById('message').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            showNotification('Pesan berhasil dikirim');
            document.getElementById('contactForm').reset();
        } else {
            throw new Error('Gagal mengirim pesan');
        }
    } catch (error) {
        showNotification(error.message, 'error');
        console.error('Error sending message:', error);
    }
});

// Fungsi untuk menangani filter dan pencarian produk
document.getElementById('search')?.addEventListener('input', debounce(async (e) => {
    const searchTerm = e.target.value;
    const category = document.getElementById('category')?.value;
    const sort = document.getElementById('sort')?.value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/products?search=${searchTerm}&category=${category}&sort=${sort}`);
        const products = await response.json();
        // Update tampilan produk
    } catch (error) {
        console.error('Error filtering products:', error);
    }
}, 300));

// Fungsi debounce untuk optimasi performa
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Event listener untuk mobile menu
const mobileMenuButton = document.getElementById('mobile-menu-button');
const mobileMenuDropdown = document.getElementById('mobile-menu-dropdown');
const mobileSearchContainer = document.getElementById('mobile-search-container');

mobileMenuButton?.addEventListener('click', () => {
    const isMenuOpen = !mobileMenuDropdown.classList.contains('hidden');
    if (isMenuOpen) {
        mobileMenuDropdown.classList.add('hidden');
        mobileSearchContainer.classList.add('hidden');
    } else {
        mobileMenuDropdown.classList.remove('hidden');
        mobileSearchContainer.classList.remove('hidden');
    }
});

// Inisialisasi
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    loadCartItems();
    updateCartCount();
}); 