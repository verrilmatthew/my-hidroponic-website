// Konfigurasi Algolia
const algoliaConfig = {
    appId: 'YOUR_ALGOLIA_APP_ID',
    apiKey: 'YOUR_ALGOLIA_SEARCH_API_KEY',
    indexName: 'products'
};

// Inisialisasi Algolia
const client = algoliasearch(algoliaConfig.appId, algoliaConfig.apiKey);
const index = client.initIndex(algoliaConfig.indexName);

// State untuk filter dan sorting
let currentFilters = {
    category: [],
    priceRange: null,
    rating: null
};

let currentSort = 'popularity';

// Fungsi untuk melakukan pencarian
async function searchProducts(query = '', filters = {}, sort = 'popularity') {
    try {
        const searchParams = {
            query: query,
            filters: buildFiltersString(filters),
            sort: getSortString(sort)
        };

        const { hits } = await index.search(query, searchParams);
        return hits;
    } catch (error) {
        console.error('Error searching products:', error);
        return [];
    }
}

// Fungsi untuk membangun string filter
function buildFiltersString(filters) {
    const filterParts = [];

    if (filters.category && filters.category.length > 0) {
        filterParts.push(`category:(${filters.category.join(' OR ')})`);
    }

    if (filters.priceRange) {
        const [min, max] = filters.priceRange;
        filterParts.push(`price:${min} TO ${max}`);
    }

    if (filters.rating) {
        filterParts.push(`rating >= ${filters.rating}`);
    }

    return filterParts.join(' AND ');
}

// Fungsi untuk mendapatkan string sorting
function getSortString(sort) {
    switch (sort) {
        case 'price_asc':
            return 'price:asc';
        case 'price_desc':
            return 'price:desc';
        case 'rating':
            return 'rating:desc';
        case 'popularity':
            return 'popularity:desc';
        default:
            return 'popularity:desc';
    }
}

// Fungsi untuk menangani perubahan filter
function handleFilterChange(filterType, value) {
    if (filterType === 'category') {
        const index = currentFilters.category.indexOf(value);
        if (index === -1) {
            currentFilters.category.push(value);
        } else {
            currentFilters.category.splice(index, 1);
        }
    } else {
        currentFilters[filterType] = value;
    }

    updateProductList();
}

// Fungsi untuk menangani perubahan sorting
function handleSortChange(sort) {
    currentSort = sort;
    updateProductList();
}

// Fungsi untuk memperbarui daftar produk
async function updateProductList() {
    const searchInput = document.getElementById('search-input');
    const query = searchInput ? searchInput.value : '';

    const products = await searchProducts(query, currentFilters, currentSort);
    renderProducts(products);
}

// Fungsi untuk merender produk
function renderProducts(products) {
    const container = document.querySelector('.produk-list');
    if (!container) return;

    container.innerHTML = products.map(product => `
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
            <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover">
            <div class="p-4">
                <h3 class="text-lg font-semibold mb-2">${product.name}</h3>
                <p class="text-gray-600 mb-2">${product.description}</p>
                <div class="flex items-center mb-2">
                    <div class="flex text-yellow-400">
                        ${Array(5).fill().map((_, i) => `
                            <i class="fas fa-star${i < product.rating ? '' : '-o'}"></i>
                        `).join('')}
                    </div>
                    <span class="text-gray-600 ml-2">(${product.reviewCount})</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-green-600 font-bold">Rp ${formatNumber(product.price)}</span>
                    <button class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700" 
                            onclick="addToCart('${product.id}')">
                        <i class="fas fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Fungsi untuk memformat angka
function formatNumber(num) {
    return new Intl.NumberFormat('id-ID').format(num);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi pencarian
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(updateProductList, 300));
    }

    // Inisialisasi filter
    const categoryFilters = document.querySelectorAll('.category-filter');
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', (e) => {
            handleFilterChange('category', e.target.value);
        });
    });

    // Inisialisasi sorting
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            handleSortChange(e.target.value);
        });
    }

    // Load produk awal
    updateProductList();
});

// Fungsi debounce untuk pencarian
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

// Export fungsi-fungsi
window.search = {
    searchProducts,
    handleFilterChange,
    handleSortChange,
    updateProductList
}; 