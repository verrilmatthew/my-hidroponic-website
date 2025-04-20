// Struktur artikel
class Article {
    constructor(id, title, content, category, author, date, tags, image) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.category = category;
        this.author = author;
        this.date = date;
        this.tags = tags;
        this.image = image;
        this.views = 0;
        this.likes = 0;
    }
}

// Kategori artikel
const categories = [
    'Tips & Tutorial',
    'Berita Industri',
    'Teknologi Hidroponik',
    'Pemeliharaan Tanaman',
    'Nutrisi & Pupuk',
    'Sistem Hidroponik'
];

// Database artikel (contoh)
let articles = [
    new Article(
        1,
        'Panduan Lengkap Memulai Hidroponik untuk Pemula',
        `# Panduan Lengkap Memulai Hidroponik untuk Pemula

Hidroponik adalah metode bercocok tanam tanpa menggunakan media tanah. Sistem ini menggunakan air yang kaya nutrisi sebagai media tanam utama.

## Keuntungan Hidroponik
1. Hemat air
2. Tanpa pestisida
3. Hasil panen lebih cepat
4. Bisa dilakukan di lahan terbatas

## Langkah-langkah Memulai
1. Pilih sistem hidroponik yang sesuai
2. Siapkan peralatan dasar
3. Pilih tanaman yang cocok
4. Atur nutrisi dan pH air
5. Monitor pertumbuhan tanaman`,
        'Tips & Tutorial',
        'Admin',
        new Date(),
        ['pemula', 'hidroponik', 'tutorial'],
        'https://example.com/images/hidroponik-pemula.jpg'
    ),
    // Tambahkan artikel lain di sini
];

// Fungsi untuk mendapatkan semua artikel
function getAllArticles() {
    return articles;
}

// Fungsi untuk mendapatkan artikel berdasarkan ID
function getArticleById(id) {
    return articles.find(article => article.id === id);
}

// Fungsi untuk mencari artikel
function searchArticles(query) {
    const searchTerm = query.toLowerCase();
    return articles.filter(article => 
        article.title.toLowerCase().includes(searchTerm) ||
        article.content.toLowerCase().includes(searchTerm) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );
}

// Fungsi untuk mendapatkan artikel berdasarkan kategori
function getArticlesByCategory(category) {
    return articles.filter(article => article.category === category);
}

// Fungsi untuk menambah view artikel
function incrementArticleViews(id) {
    const article = articles.find(article => article.id === id);
    if (article) {
        article.views++;
    }
}

// Fungsi untuk menambah like artikel
function incrementArticleLikes(id) {
    const article = articles.find(article => article.id === id);
    if (article) {
        article.likes++;
    }
}

// Export fungsi-fungsi
module.exports = {
    Article,
    categories,
    getAllArticles,
    getArticleById,
    searchArticles,
    getArticlesByCategory,
    incrementArticleViews,
    incrementArticleLikes
}; 