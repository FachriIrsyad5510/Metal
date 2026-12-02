// ==========================================
// DATA DUMMY AKUN (2 AKUN DUMMY)
// ==========================================
const dummyUsers = [
    {
        email: "metalhead@gmail.com",
        password: "metal123",
        name: "Metalhead Sejati"
    },
    {
        email: "headbanger@gmail.com",
        password: "head123",
        name: "Headbanger Pro"
    }
];

const adminUser = {
    email: "admin@skullcrush.com",
    password: "admin123",
    name: "Admin SKULL CRUSH",
    role: "admin"
};

const ticketPrices = {
    "Mosh Pit": 750000,
    "VIP Skull Zone": 1500000,
    "Tribune": 450000
};

// ==========================================
// ELEMEN DOM
// ==========================================
const authSection = document.getElementById('auth-section');
const mainContent = document.getElementById('main-content');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');

const userDisplayName = document.getElementById('user-display-name');
const btnLogout = document.getElementById('btn-logout');
const venueLink = document.querySelector('.btn-venue-link');
const adminDashboard = document.getElementById('admin-dashboard');
const customerContent = document.querySelectorAll('.customer-content');
const adminTicketsSold = document.getElementById('admin-tickets-sold');
const adminRevenue = document.getElementById('admin-revenue');
const adminCategorySales = document.getElementById('admin-category-sales');
const adminTransactionList = document.getElementById('admin-transaction-list');
const adminEmptyState = document.getElementById('admin-empty-state');

// Modal & Checkout Elements
const checkoutModal = document.getElementById('checkout-modal');
const closeModal = document.querySelector('.close-modal');
const modalTitle = document.getElementById('modal-title');
const modalTicketType = document.getElementById('modal-ticket-type');
const modalTicketPrice = document.getElementById('modal-ticket-price');
const ticketQtyInput = document.getElementById('ticket-qty');
const btnConfirmPay = document.getElementById('btn-confirm-pay');
const buyButtons = document.querySelectorAll('.btn-buy');

// E-Ticket & QR Elements
const modalBodyContent = document.getElementById('modal-body-content');
const eticketResult = document.getElementById('eticket-result');
const qrcodeContainer = document.getElementById('qrcode');
const ticketIdCode = document.getElementById('ticket-id-code');
const btnCloseTicket = document.getElementById('btn-close-ticket');

let selectedPricePerItem = 0;
let qrCodeInstance = null; // Menyimpan objek QR code

// ==========================================
// 1. NAVIGATION BETWEEN LOGIN & REGISTER
// ==========================================
showRegisterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
});

showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
});

// ==========================================
// 2. LOGIKA LOGIN & REGISTRASI
// ==========================================
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('login-email').value.trim();
    const passwordInput = document.getElementById('login-password').value.trim();

    const foundUser = emailInput === adminUser.email && passwordInput === adminUser.password
        ? adminUser
        : dummyUsers.find(user => user.email === emailInput && user.password === passwordInput);

    if (foundUser) {
        alert(`Selamat datang di arena, ${foundUser.name}! 🤘🔥`);
        localStorage.setItem('loggedInUser', JSON.stringify(foundUser));
        showMainApp(foundUser);
        loginForm.reset();
    } else {
        alert("❌ Email atau Password salah!\n\n💡 Akun demo:\n1. Admin: admin@skullcrush.com / admin123\n2. metalhead@gmail.com / metal123\n3. headbanger@gmail.com / head123");
    }
});

registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('reg-name').value.trim();
    const emailInput = document.getElementById('reg-email').value.trim();
    const passwordInput = document.getElementById('reg-password').value.trim();

    const existingUser = dummyUsers.find(user => user.email === emailInput);
    if (existingUser) {
        alert("❌ Email ini sudah terdaftar!");
        return;
    }

    const newUser = { name: nameInput, email: emailInput, password: passwordInput, role: "user" };
    dummyUsers.push(newUser);

    alert("✅ Akun berhasil dibuat! Silakan masuk.");
    registerForm.reset();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
});

btnLogout.addEventListener('click', () => {
    localStorage.removeItem('loggedInUser');
    mainContent.classList.add('hidden');
    authSection.classList.remove('hidden');
    alert("Kamu telah keluar dari arena. ☠️");
});

function showMainApp(user) {
    const isAdmin = user.role === "admin";
    userDisplayName.textContent = user.name;
    authSection.classList.add('hidden');
    mainContent.classList.remove('hidden');
    adminDashboard.classList.toggle('hidden', !isAdmin);
    venueLink.classList.toggle('hidden', isAdmin);
    customerContent.forEach(section => section.classList.toggle('hidden', isAdmin));
    if (isAdmin) {
        renderAdminDashboard();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const savedUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (savedUser) {
        showMainApp(savedUser);
    }
});

function readTicketSales() {
    try {
        const sales = JSON.parse(localStorage.getItem('ticketSales') || '[]');
        if (!Array.isArray(sales)) {
            throw new Error("Data penjualan harus berupa daftar transaksi.");
        }
        return sales;
    } catch (error) {
        console.error("Gagal membaca data penjualan:", error);
        alert("Data penjualan tidak dapat dibaca. Periksa penyimpanan browser.");
        return null;
    }
}

function formatRupiah(amount) {
    return `Rp ${amount.toLocaleString('id-ID')}`;
}

function renderAdminDashboard() {
    const sales = readTicketSales();
    if (!sales) {
        return;
    }

    const categoryTotals = {};
    let totalTickets = 0;
    let totalRevenue = 0;

    sales.forEach(sale => {
        totalTickets += sale.quantity;
        totalRevenue += sale.total;
        if (!categoryTotals[sale.ticketType]) {
            categoryTotals[sale.ticketType] = { quantity: 0, revenue: 0 };
        }
        categoryTotals[sale.ticketType].quantity += sale.quantity;
        categoryTotals[sale.ticketType].revenue += sale.total;
    });

    adminTicketsSold.textContent = totalTickets.toLocaleString('id-ID');
    adminRevenue.textContent = formatRupiah(totalRevenue);
    adminCategorySales.textContent = "";
    Object.keys(ticketPrices).forEach(category => {
        const totals = categoryTotals[category] || { quantity: 0, revenue: 0 };
        const row = document.createElement('tr');
        [category, totals.quantity.toLocaleString('id-ID'), formatRupiah(totals.revenue)].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        adminCategorySales.appendChild(row);
    });

    adminTransactionList.textContent = "";
    sales.slice().reverse().slice(0, 10).forEach(sale => {
        const row = document.createElement('tr');
        const values = [
            sale.ticketId,
            sale.buyer,
            sale.ticketType,
            sale.quantity.toLocaleString('id-ID'),
            formatRupiah(sale.total),
            new Date(sale.createdAt).toLocaleString('id-ID')
        ];
        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        adminTransactionList.appendChild(row);
    });
    adminEmptyState.classList.toggle('hidden', sales.length > 0);
}

// ==========================================
// 3. LOGIKA PEMBELIAN TIKET & QR CODE
// ==========================================
buyButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const ticketCategory = e.target.getAttribute('data-ticket');
        selectedPricePerItem = parseInt(e.target.getAttribute('data-price'));

        // Reset tampilan modal ke mode form pembelian
        modalTitle.textContent = "KONFIRMASI PEMBELIAN";
        modalBodyContent.classList.remove('hidden');
        eticketResult.classList.add('hidden');

        modalTicketType.textContent = ticketCategory;
        ticketQtyInput.value = 1;
        updateTotalPrice();

        checkoutModal.classList.remove('hidden');
    });
});

ticketQtyInput.addEventListener('input', updateTotalPrice);

function updateTotalPrice() {
    const qty = parseInt(ticketQtyInput.value) || 1;
    const totalPrice = selectedPricePerItem * qty;
    modalTicketPrice.textContent = `Rp ${totalPrice.toLocaleString('id-ID')}`;
}

// Tutup Modal dengan tombol (x)
closeModal.addEventListener('click', () => {
    checkoutModal.classList.add('hidden');
});

// Tutup modal dengan tombol "SELESAI" di e-ticket
btnCloseTicket.addEventListener('click', () => {
    checkoutModal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
    if (e.target === checkoutModal) {
        checkoutModal.classList.add('hidden');
    }
});

// Ketika Tombol Bayar Sekarang Ditekan -> Generate QR Code
btnConfirmPay.addEventListener('click', () => {
    const qty = Number(ticketQtyInput.value);
    const ticketType = modalTicketType.textContent;
    const currentUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (!Number.isInteger(qty) || qty < 1 || qty > 5) {
        alert("Jumlah tiket harus berupa bilangan bulat antara 1 dan 5.");
        return;
    }

    const sales = readTicketSales();
    if (!sales) {
        return;
    }
    
    // Buat kode unik tiket (Contoh: SKULL-2026-X9A2)
    const randomString = Math.random().toString(36).substring(2, 8).toUpperCase();
    const uniqueTicketId = `SKULL-2026-${randomString}`;
    const sale = {
        ticketId: uniqueTicketId,
        buyer: currentUser ? currentUser.name : 'Metalhead',
        ticketType,
        quantity: qty,
        total: selectedPricePerItem * qty,
        createdAt: new Date().toISOString()
    };

    try {
        localStorage.setItem('ticketSales', JSON.stringify([...sales, sale]));
    } catch (error) {
        console.error("Gagal menyimpan transaksi tiket:", error);
        alert("Transaksi tidak dapat disimpan di browser ini. E-ticket belum dibuat.");
        return;
    }

    // Sembunyikan form pembayaran, tampilkan e-ticket section
    modalTitle.textContent = "E-TICKET KONSER";
    modalBodyContent.classList.add('hidden');
    eticketResult.classList.remove('hidden');
    ticketIdCode.textContent = uniqueTicketId;

    // Bersihkan QR Code lama jika ada
    qrcodeContainer.innerHTML = "";

    // Data yang akan tersimpan di dalam QR Code saat di-scan petugas gate
    const qrTextContent = `EVENT: SKULL CRUSH FESTIVAL 2026\nKATEGORI: ${ticketType}\nJUMLAH: ${qty} Tiket\nNAMA: ${currentUser ? currentUser.name : 'Metalhead'}\nID: ${uniqueTicketId}`;

    // Generate QR Code baru menggunakan library qrcode.js
    new QRCode(qrcodeContainer, {
        text: qrTextContent,
        width: 160,
        height: 160,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
});