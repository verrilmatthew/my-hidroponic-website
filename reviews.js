// Fungsi untuk menampilkan rating dalam bentuk bintang
function renderRating(rating) {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        stars.push(`
            <i class="fas fa-star${i <= rating ? '' : '-o'} text-yellow-400"></i>
        `);
    }
    return stars.join('');
}

// Fungsi untuk menghitung rata-rata rating
function calculateAverageRating(reviews) {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
}

// Fungsi untuk menampilkan distribusi rating
function renderRatingDistribution(reviews) {
    const distribution = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
    reviews.forEach(review => distribution[review.rating]++);
    
    return Object.entries(distribution).map(([rating, count]) => `
        <div class="flex items-center mb-2">
            <div class="w-16 text-sm text-gray-600">${rating} bintang</div>
            <div class="flex-1 h-2 bg-gray-200 rounded-full">
                <div class="h-2 bg-yellow-400 rounded-full" 
                     style="width: ${(count / reviews.length * 100) || 0}%">
                </div>
            </div>
            <div class="w-16 text-sm text-gray-600 text-right">${count}</div>
        </div>
    `).join('');
}

// Fungsi untuk menampilkan ulasan
function renderReviews(reviews) {
    return reviews.map(review => `
        <div class="border-b border-gray-200 py-4">
            <div class="flex items-center mb-2">
                <div class="flex">
                    ${renderRating(review.rating)}
                </div>
                <span class="ml-2 text-sm text-gray-600">${review.date}</span>
            </div>
            <h4 class="font-semibold mb-2">${review.title}</h4>
            <p class="text-gray-600 mb-2">${review.content}</p>
            <div class="flex items-center text-sm text-gray-500">
                <span>Oleh: ${review.author}</span>
                ${review.verified ? `
                    <span class="ml-2 text-green-600">
                        <i class="fas fa-check-circle"></i> Pembelian Terverifikasi
                    </span>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Fungsi untuk menangani form ulasan
function handleReviewForm(productId) {
    const form = document.getElementById('review-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const review = {
            productId,
            rating: formData.get('rating'),
            title: formData.get('title'),
            content: formData.get('content'),
            author: formData.get('author'),
            email: formData.get('email')
        };

        try {
            // Kirim ulasan ke server
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(review)
            });

            if (response.ok) {
                alert('Ulasan Anda telah terkirim. Terima kasih!');
                form.reset();
                // Refresh daftar ulasan
                loadReviews(productId);
            } else {
                throw new Error('Gagal mengirim ulasan');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Terjadi kesalahan. Silakan coba lagi.');
        }
    });
}

// Fungsi untuk memuat ulasan
async function loadReviews(productId) {
    try {
        const response = await fetch(`/api/reviews?productId=${productId}`);
        const reviews = await response.json();
        
        // Update rating rata-rata
        const averageRating = calculateAverageRating(reviews);
        document.getElementById('average-rating').textContent = averageRating;
        document.getElementById('rating-stars').innerHTML = renderRating(averageRating);
        
        // Update distribusi rating
        document.getElementById('rating-distribution').innerHTML = renderRatingDistribution(reviews);
        
        // Update daftar ulasan
        document.getElementById('reviews-list').innerHTML = renderReviews(reviews);
        
        // Update jumlah ulasan
        document.getElementById('reviews-count').textContent = reviews.length;
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

// Fungsi untuk inisialisasi sistem rating
function initRatingSystem(productId) {
    // Load ulasan saat halaman dimuat
    loadReviews(productId);
    
    // Setup form ulasan
    handleReviewForm(productId);
    
    // Setup rating stars
    const ratingInputs = document.querySelectorAll('.rating-input');
    ratingInputs.forEach(input => {
        input.addEventListener('change', function() {
            const rating = this.value;
            const stars = this.parentElement.querySelectorAll('i');
            stars.forEach((star, index) => {
                star.classList.toggle('fa-star', index < rating);
                star.classList.toggle('fa-star-o', index >= rating);
            });
        });
    });
}

// Export fungsi yang diperlukan
window.ratingSystem = {
    init: initRatingSystem,
    loadReviews: loadReviews
}; 