import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    FacebookAuthProvider,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    signOut,
    onAuthStateChanged,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, onSnapshot, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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

setPersistence(auth, browserLocalPersistence).catch((err) => console.error(err));

// خانتين لإيميلات الأدمن (إنت وصاحب الموقع)
const ADMIN_EMAILS = [
    "abdallahadamyahoo@gmail.com",
    "OWNER_EMAIL@gmail.com"
];

// رقم واتساب المتجر بالصيغة الدولية بدون علامة +
const WHATSAPP_NUMBER = "201000000000";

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
let cart = JSON.parse(localStorage.getItem("muscle_fuel_cart")) || [];
let currentLang = "ar";
let currentCategory = "all";
let isSignupMode = false;
let isPhoneMode = false;
let currentUser = null;
let confirmationResult = null;

function updateCartBadge() {
    const countEl = document.getElementById("cartCount");
    if (countEl) countEl.textContent = cart.length;
}

// حفظ السلة: في Firestore لو المستخدم مسجل دخول، وفي localStorage لو زائر
async function saveCart() {
    updateCartBadge();
    if (currentUser) {
        try {
            await setDoc(doc(db, "carts", currentUser.uid), {
                items: cart,
                updatedAt: Date.now()
            });
        } catch (err) {
            console.error("خطأ في حفظ السلة على الحساب:", err);
        }
    } else {
        localStorage.setItem("muscle_fuel_cart", JSON.stringify(cart));
    }
}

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
        googleLogin: "المتابعة باستخدام Google",
        fbLogin: "المتابعة باستخدام Facebook",
        usePhone: "الدخول برقم التلفون",
        useEmail: "الدخول بالبريد الإلكتروني",
        sendCode: "إرسال كود التفعيل SMS",
        verifyCode: "تأكيد الكود والدخول",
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
        googleLogin: "Continue with Google",
        fbLogin: "Continue with Facebook",
        usePhone: "Sign in with Phone",
        useEmail: "Sign in with Email",
        sendCode: "Send SMS Code",
        verifyCode: "Verify & Sign In",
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

window.addEventListener("DOMContentLoaded", () => {
    ["authModal", "cartModal", "productModal"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
    updateCartBadge();
});

onSnapshot(collection(db, "products"), (snapshot) => {
    if (!snapshot.empty) {
        products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
        products = [...defaultProducts];
    }
    renderProducts();
});

// مزامنة السلة تلقائياً عند تسجيل الدخول أو الخروج
onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    const authBtn = document.getElementById("authBtn");
    const adminLink = document.getElementById("adminLink");

    if (user) {
        authBtn.textContent = translations[currentLang].logout;
        authBtn.onclick = () => signOut(auth);
        
        const isAdmin = user.email && ADMIN_EMAILS.some(
            adminEmail => adminEmail.toLowerCase() === user.email.toLowerCase()
        );
        adminLink.style.display = isAdmin ? "inline-block" : "none";

        // جلب السلة المحفوظة على حساب المستخدم ودمجها مع أي منتجات أضافها قبل الدخول
        try {
            const cartRef = doc(db, "carts", user.uid);
            const cartSnap = await getDoc(cartRef);
            const cloudCart = cartSnap.exists() ? (cartSnap.data().items || []) : [];
            const guestCart = JSON.parse(localStorage.getItem("muscle_fuel_cart")) || [];

            if (guestCart.length > 0) {
                cart = [...cloudCart, ...guestCart];
                localStorage.removeItem("muscle_fuel_cart");
                await setDoc(cartRef, { items: cart, updatedAt: Date.now() });
            } else {
                cart = cloudCart;
            }
        } catch (err) {
            console.error("خطأ في تحميل سلة الحساب:", err);
        }
        updateCartBadge();
    } else {
        authBtn.textContent = translations[currentLang].login;
        authBtn.onclick = window.openAuthModal;
        adminLink.style.display = "none";

        // عند تسجيل الخروج: تفريغ العرض والرجوع لسلة الزائر المحلية فقط
        cart = JSON.parse(localStorage.getItem("muscle_fuel_cart")) || [];
        updateCartBadge();
    }
});

window.loginWithGoogle = async () => {
    try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        closeAuthModal();
    } catch (err) {
        alert("خطأ في تسجيل الدخول بجوجل: " + err.message);
    }
};

window.loginWithFacebook = async () => {
    try {
        const provider = new FacebookAuthProvider();
        await signInWithPopup(auth, provider);
        closeAuthModal();
    } catch (err) {
        alert("تأكد من تفعيل Facebook في Firebase أولاً: " + err.message);
    }
};

window.togglePhoneMode = (e) => {
    e.preventDefault();
    isPhoneMode = !isPhoneMode;
    document.getElementById("emailAuthSection").style.display = isPhoneMode ? "none" : "block";
    document.getElementById("emailSwitchRow").style.display = isPhoneMode ? "none" : "block";
    document.getElementById("phoneAuthSection").style.display = isPhoneMode ? "block" : "none";
    document.getElementById("phoneToggleLink").textContent = isPhoneMode
        ? translations[currentLang].useEmail
        : translations[currentLang].usePhone;
};

window.sendPhoneCode = async () => {
    const phoneNumber = document.getElementById("userPhone").value.trim();
    if (!phoneNumber.startsWith("+")) {
        return alert("اكتب الرقم بالصيغة الدولية، مثال: +201012345678");
    }

    try {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
                size: "normal"
            });
        }
        confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
        document.getElementById("otpVerifyBox").style.display = "block";
        alert("تم إرسال كود التفعيل في رسالة SMS.");
    } catch (err) {
        alert("تأكد من تفعيل Phone في Firebase: " + err.message);
    }
};

window.verifyPhoneCode = async () => {
    const code = document.getElementById("phoneOtpCode").value.trim();
    if (!code || !confirmationResult) return alert("اكتب كود التفعيل المكون من 6 أرقام.");

    try {
        await confirmationResult.confirm(code);
        closeAuthModal();
    } catch (err) {
        alert("الكود غير صحيح: " + err.message);
    }
};

function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const filtered = currentCategory === "all" ? products : products.filter(p => p.category === currentCategory);

    grid.innerHTML = filtered.map(p => {
        const name = currentLang === "ar" ? p.nameAr : p.nameEn;
        const desc = currentLang === "ar" ? (p.descAr || "") : (p.descEn || "");
        const catText = catLabels[p.category] ? catLabels[p.category][currentLang] : p.category;
        const imgHtml = p.img
            ? `<img src="${p.img}" alt="${name}" onclick="openProductModal('${p.id}')" style="width:100%;height:200px;object-fit:cover;border-radius:10px;margin-bottom:12px;cursor:pointer;">`
            : `<div onclick="openProductModal('${p.id}')" style="height:180px;display:flex;align-items:center;justify-content:center;color:#22c55e;font-size:24px;font-weight:bold;letter-spacing:1px;cursor:pointer;">${p.category.toUpperCase()}</div>`;

        return `
            <div class="product-card">
                <span class="badge">${catText}</span>
                ${imgHtml}
                <h3 onclick="openProductModal('${p.id}')" style="cursor:pointer;">${name}</h3>
                <p style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${desc}</p>
                <div class="card-footer">
                    <span class="price">${Number(p.price).toLocaleString()} EGP</span>
                    <button class="add-to-cart-btn" onclick="addToCart('${p.id}')">${translations[currentLang].addToCart}</button>
                </div>
            </div>
        `;
    }).join("");
}

window.openProductModal = (id) => {
    const p = products.find(item => item.id === id);
    if (!p) return;

    const modal = document.getElementById("productModal");
    if (!modal) return;

    const content = modal.querySelector(".modal-content");
    content.style.textAlign = currentLang === "ar" ? "right" : "left";

    const name = currentLang === "ar" ? p.nameAr : p.nameEn;
    const desc = currentLang === "ar" ? (p.descAr || "لا يوجد وصف إضافي") : (p.descEn || "No additional description");
    const catText = catLabels[p.category] ? catLabels[p.category][currentLang] : p.category;

    document.getElementById("productDetailImg").innerHTML = p.img
        ? `<img src="${p.img}" alt="${name}" style="width:100%;max-height:280px;object-fit:contain;border-radius:12px;background:#0a0a0a;">`
        : `<div style="height:160px;background:#0a0a0a;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#22c55e;font-size:28px;font-weight:bold;">${p.category.toUpperCase()}</div>`;

    document.getElementById("productDetailCat").textContent = catText;
    document.getElementById("productDetailName").textContent = name;
    document.getElementById("productDetailDesc").textContent = desc;
    document.getElementById("productDetailPrice").textContent = `${Number(p.price).toLocaleString()} EGP`;

    const addBtn = document.getElementById("productDetailAddBtn");
    addBtn.textContent = translations[currentLang].addToCart;
    addBtn.onclick = () => {
        window.addToCart(p.id);
        window.closeProductModal();
    };

    modal.style.display = "block";
};

window.closeProductModal = () => {
    const modal = document.getElementById("productModal");
    if (modal) modal.style.display = "none";
};

window.filterProducts = (cat, btn) => {
    currentCategory = cat;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts();
};

window.addToCart = async (id) => {
    const item = products.find(p => p.id === id);
    if (!item) return;
    cart.push(item);
    await saveCart();
};

window.removeFromCart = async (index) => {
    cart.splice(index, 1);
    await saveCart();
    window.openCartModal();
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
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #222;">
                <span>${name}</span>
                <div>
                    <span style="color:#22c55e;margin-left:10px;">${item.price} EGP</span>
                    <button onclick="removeFromCart(${idx})" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:2px 8px;cursor:pointer;">&times;</button>
                </div>
            </div>`;
        }).join("");
    }
    document.getElementById("cartTotal").textContent = total.toLocaleString();
    modal.style.display = "block";
};

window.closeCartModal = () => document.getElementById("cartModal").style.display = "none";

window.checkoutWhatsApp = () => {
    if (cart.length === 0) return alert(currentLang === "ar" ? "أضف منتجات للسلة أولاً." : "Add products first.");
    let msg = currentLang === "ar" ? "السلام عليكم، أرغب في طلب المنتجات التالية من MUSCLE FUEL:\n" : "Hello, I want to order from MUSCLE FUEL:\n";
    let total = 0;
    cart.forEach(p => {
        total += Number(p.price);
        msg += `- ${currentLang === "ar" ? p.nameAr : p.nameEn} (${p.price} EGP)\n`;
    });
    msg += `\nTotal: ${total} EGP`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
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
    if (!email || !pass) return alert("يرجى إدخال البريد الإلكتروني وكلمة المرور.");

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

updateCartBadge();
renderProducts();
