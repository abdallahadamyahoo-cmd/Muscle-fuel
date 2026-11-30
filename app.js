import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB8UQELMno6dAC5XzDVQaS-HzK3FK7dNTY",
    authDomain: "muscle-feul.firebaseapp.com",
    projectId: "muscle-feul",
    storageBucket: "muscle-feul.firebasestorage.app",
    messagingSenderId: "410561370398",
    appId: "1:410561370398:web:6892eac328b6374a66510f",
    measurementId: "G-XS67WM5WY8"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// حط إيميلك هنا عشان زرار لوحة التحكم يظهرلك إنت بس لما تسجل دخول
const ADMIN_EMAIL = "abdallahadamyahoo@gmail.com";

// منتجات افتراضية تظهر لو قاعدة البيانات لسه فاضية
const defaultProducts = [
    {
        id: "def1",
        nameAr: "واي بروتين جولد ستاندرد",
        nameEn: "Gold Standard Whey Protein",
        category: "protein",
        price: 3200,
        img: "",
        descAr: "24 جرام بروتين صافي لكل سكوب لاستشفاء وبناء العضلات - 5 باوند",
        descEn: "24g pure whey protein isolate & concentrate per scoop - 5 lbs"
    },
    {
        id: "def2",
        nameAr: "كرياتين مونوهيدرات نقي",
        nameEn: "Micronized Creatine Monohydrate",
        category: "creatine",
        price: 1150,
        img: "",
        descAr: "زيادة القوة البدنية والتحمل والحجم العضلي - 300 جرام",
        descEn: "Pure micronized creatine for maximum strength & power - 300g"
    },
    {
        id: "def3",
        nameAr: "بري وورك أوت إكستريم باور",
        nameEn: "Extreme Pre-Workout Pump",
        category: "preworkout",
        price: 1400,
        img: "",
        descAr: "كافيين وبيتا ألانين لأعلى تركيز وضخ دم في التمرين - نكهة التوت",
        descEn: "Caffeine & Beta-Alanine for maximum focus & pump - Berry flavor"
    },
    {
        id: "def4",
        nameAr: "مالتي فيتامين وأوميجا 3 للرياضيين",
        nameEn: "Athletes Multivitamin & Omega-3",
        category: "vitamins",
        price: 650,
        img: "",
        descAr: "تركيبة متكاملة لدعم المفاصل والمناعة والاستشفاء العضلي - 60 كبسولة",
        descEn: "Complete formula supporting joints, immunity & muscle recovery - 60 caps"
    }
];

let products = [...defaultProducts];
let cart = [];
let currentLang = "ar";
let currentCategory = "all";
let isSignupMode = false;
let currentUser = null;

const translations = {
    ar: {
        login: "تسجيل الدخول",
        logout: "خروج",
        adminBtn: "لوحة التحكم",
        cart: "السلة",
        heroTitle: "وقود عضلاتك الحقيقي",
        heroSub: "مكملات غذائية أصلية 100% بأعلى جودة وأفضل سعر في مصر",
        catAll: "الكل",
        catProtein: "بروتين",
        catCreatine: "كرياتين",
        catPre: "باور",
        catVit: "فيتامينات",
        addToCart: "أضف للسلة +",
        yourCart: "سلة المشتريات",
        total: "الإجمالي:",
        checkout: "إتمام الطلب عبر واتساب",
        noAccount: "معندكش حساب؟",
        createAccount: "إنشاء حساب جديد",
        haveAccount: "عندك حساب بالفعل؟",
        rights: "© 2026 MUSCLE FUEL. جميع الحقوق محفوظة.",
        devBy: "برمجة وتطوير",
        devName: "عبدالله عاطف"
    },
    en: {
        login: "Login",
        logout: "Logout",
        adminBtn: "Admin Panel",
        cart: "Cart",
        heroTitle: "Fuel Your True Muscle",
        heroSub: "100% Authentic Supplements with Top Quality & Best Prices in Egypt",
        catAll: "All",
        catProtein: "Protein",
        catCreatine: "Creatine",
        catPre: "Pre-Workout",
        catVit: "Vitamins",
        addToCart: "Add to Cart +",
        yourCart: "Your Cart",
        total: "Total:",
        checkout: "Order via WhatsApp",
        noAccount: "Don't have an account?",
        createAccount: "Create Account",
        haveAccount: "Already have an account?",
        rights: "© 2026 MUSCLE FUEL. All rights reserved.",
        devBy: "Developed by",
        devName: "Abdallah Atef"
    }
};

const catLabels = {
    protein: { ar: "بروتين", en: "Protein" },
    creatine: { ar: "كرياتين", en: "Creatine" },
    preworkout: { ar: "باور", en: "Pre-Workout" },
    vitamins: { ar: "فيتامينات وصحة", en: "Health & Immunity" }
};

// الاستماع المباشر للمنتجات من Firestore
onSnapshot(collection(db, "products"), (snapshot) => {
    if (!snapshot.empty) {
        products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
        products = [...defaultProducts];
    }
    renderProducts();
});

// مراقبة حالة تسجيل الدخول
onAuthStateChanged(auth, (user) => {
    currentUser = user;
    const authBtn = document.getElementById("authBtn");
    const adminLink = document.getElementById("adminLink");

    if (user) {
        authBtn.textContent = translations[currentLang].logout;
        authBtn.onclick = () => signOut(auth);
        if (user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            adminLink.style.display = "inline-block";
        } else {
            adminLink.style.display = "none";
        }
    } else {
        authBtn.textContent = translations[currentLang].login;
        authBtn.onclick = window.openAuthModal;
        adminLink.style.display = "none";
    }
});

function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const filtered = currentCategory === "all" ? products : products.filter(p => p.category === currentCategory);

    grid.innerHTML = filtered.map(p => {
        const name = currentLang === "ar" ? p.nameAr : p.nameEn;
        const desc = currentLang === "ar" ? (p.descAr || "") : (p.descEn || "");
        const catText = catLabels[p.category] ? catLabels[p.category][currentLang] : p.category;
        const imgHtml = p.img
            ? `<img src="${p.img}" alt="${name}" style="width:100%;height:200px;object-fit:cover;border-radius:10px;margin-bottom:12px;">`
            : `<div style="height:180px;display:flex;align-items:center;justify-content:center;color:#22c55e;font-size:24px;font-weight:bold;letter-spacing:1px;">${p.category.toUpperCase()}</div>`;

        return `
            <div class="product-card">
                <span class="badge">${catText}</span>
                ${imgHtml}
                <h3>${name}</h3>
                <p>${desc}</p>
                <div class="card-footer">
                    <span class="price">${Number(p.price).toLocaleString()} EGP</span>
                    <button class="add-to-cart-btn" onclick="addToCart('${p.id}')">${translations[currentLang].addToCart}</button>
                </div>
            </div>
        `;
    }).join("");
}

window.filterProducts = (cat, btn) => {
    currentCategory = cat;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts();
};

window.addToCart = (id) => {
    const item = products.find(p => p.id === id);
    if (!item) return;
    cart.push(item);
    document.getElementById("cartCount").textContent = cart.length;
};

window.openCartModal = () => {
    const modal = document.getElementById("cartModal");
    const itemsDiv = document.getElementById("cartItems");
    let total = 0;

    if (cart.length === 0) {
        itemsDiv.innerHTML = `<p style="color:#888;">${currentLang === "ar" ? "السلة فارغة حالياً" : "Your cart is empty"}</p>`;
    } else {
        itemsDiv.innerHTML = cart.map((item, idx) => {
            total += Number(item.price);
            const name = currentLang === "ar" ? item.nameAr : item.nameEn;
            return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #222;">
                <span>${name}</span>
                <span style="color:#22c55e;">${item.price} EGP</span>
            </div>`;
        }).join("");
    }
    document.getElementById("cartTotal").textContent = total.toLocaleString();
    modal.style.display = "block";
};

window.closeCartModal = () => document.getElementById("cartModal").style.display = "none";

window.checkoutWhatsApp = () => {
    if (cart.length === 0) return alert(currentLang === "ar" ? "أضف منتجات للسلة أولاً!" : "Add products first!");
    let msg = currentLang === "ar" ? "السلام عليكم، عاوز أطلب المنتجات دي من MUSCLE FUEL:\n" : "Hello, I want to order from MUSCLE FUEL:\n";
    let total = 0;
    cart.forEach(p => {
        total += Number(p.price);
        msg += `- ${currentLang === "ar" ? p.nameAr : p.nameEn} (${p.price} EGP)\n`;
    });
    msg += `\nTotal: ${total} EGP`;
    window.open(`https://wa.me/201000000000?text=${encodeURIComponent(msg)}`, "_blank");
};

window.openAuthModal = () => document.getElementById("authModal").style.display = "block";
window.closeAuthModal = () => document.getElementById("authModal").style.display = "none";

window.toggleAuthMode = (e) => {
    e.preventDefault();
    isSignupMode = !isSignupMode;
    document.getElementById("authTitle").textContent = isSignupMode ? translations[currentLang].createAccount : translations[currentLang].login;
    document.getElementById("authSubmitBtn").textContent = isSignupMode ? translations[currentLang].createAccount : translations[currentLang].login;
    document.getElementById("authSwitchText").textContent = isSignupMode ? translations[currentLang].haveAccount : translations[currentLang].noAccount;
    document.getElementById("authSwitchLink").textContent = isSignupMode ? translations[currentLang].login : translations[currentLang].createAccount;
};

window.submitAuth = async () => {
    const email = document.getElementById("userEmail").value.trim();
    const pass = document.getElementById("userPass").value;
    if (!email || !pass) return alert("اكتب الإيميل والباسورد!");

    try {
        if (isSignupMode) {
            await createUserWithEmailAndPassword(auth, email, pass);
        } else {
            await signInWithEmailAndPassword(auth, email, pass);
        }
        closeAuthModal();
    } catch (err) {
        alert("خطأ: " + err.message);
    }
};

window.toggleLanguage = () => {
    currentLang = currentLang === "ar" ? "en" : "ar";
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.getElementById("langBtn").textContent = currentLang === "ar" ? "English" : "عربي";

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (translations[currentLang][key]) el.textContent = translations[currentLang][key];
    });

    if (currentUser) {
        document.getElementById("authBtn").textContent = translations[currentLang].logout;
    }
    renderProducts();
};

renderProducts();
