// Konfigurasi Firebase
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Inisialisasi Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Fungsi untuk registrasi
async function register(email, password, userData) {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Simpan data tambahan pengguna
        await db.collection('users').doc(user.uid).set({
            ...userData,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Kirim email verifikasi
        await user.sendEmailVerification();
        
        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Fungsi untuk login
async function login(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        if (!user.emailVerified) {
            await auth.signOut();
            return { success: false, error: 'Email belum diverifikasi' };
        }
        
        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Fungsi untuk reset password
async function resetPassword(email) {
    try {
        await auth.sendPasswordResetEmail(email);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Fungsi untuk logout
async function logout() {
    try {
        await auth.signOut();
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Fungsi untuk mendapatkan data pengguna
async function getUserData(userId) {
    try {
        const doc = await db.collection('users').doc(userId).get();
        if (doc.exists) {
            return { success: true, data: doc.data() };
        }
        return { success: false, error: 'Data pengguna tidak ditemukan' };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Fungsi untuk update data pengguna
async function updateUserData(userId, data) {
    try {
        await db.collection('users').doc(userId).update(data);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Event listener untuk status autentikasi
auth.onAuthStateChanged((user) => {
    if (user) {
        // Pengguna sudah login
        console.log('User is logged in:', user.uid);
        updateUIForLoggedInUser(user);
    } else {
        // Pengguna belum login
        console.log('User is logged out');
        updateUIForLoggedOutUser();
    }
});

// Fungsi untuk update UI berdasarkan status login
function updateUIForLoggedInUser(user) {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userMenu = document.getElementById('user-menu');
    
    if (loginBtn) loginBtn.style.display = 'none';
    if (registerBtn) registerBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'block';
    if (userMenu) userMenu.style.display = 'block';
    
    // Tampilkan nama pengguna
    getUserData(user.uid).then(result => {
        if (result.success) {
            const userName = document.getElementById('user-name');
            if (userName) userName.textContent = result.data.name;
        }
    });
}

function updateUIForLoggedOutUser() {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userMenu = document.getElementById('user-menu');
    
    if (loginBtn) loginBtn.style.display = 'block';
    if (registerBtn) registerBtn.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (userMenu) userMenu.style.display = 'none';
}

// Export fungsi-fungsi
window.auth = {
    register,
    login,
    logout,
    resetPassword,
    getUserData,
    updateUserData
}; 