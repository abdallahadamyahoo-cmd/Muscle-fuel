// ==========================================
// 1. إعدادات صاحب المتجر (غيرهم ببيانات العميل بسهولة)
// ==========================================
const STORE_CONFIG = {
    whatsappNumber: "201000000000", // رقم واتساب صاحب المحل بكود الدولة (20) من غير +
    instapayLink: "https://ipn.eg/S/username/instapay/000000" // لينك انستا باي
};

// ==========================================
// 2. قاموس الترجمة الفورية (عربي / إنجليزي)
// ==========================================
let currentLang = "ar";

const translations = {
    ar: {
        login: "تسجيل الدخول",
        cart: "السلة",
        heroTitle: "ابني فورمتك بأقوى المكملات الأصلية",
        heroSub: "واي بروتين، كرياتين، وبري وورك أوت بأعلى جودة وتوصيل سريع لحد باب البيت",
        catAll: "جميع المنتجات",
        catProtein: "بروتين",
        catCreatine: "كرياتين",
        catPre: "مكملات الطاقة",
        catVitamins: "فيتامينات وصحة",
        cartTitle: "سلة المشتريات",
        emptyCart: "السلة فاضية حالياً",
        total: "الإجمالي:",
        checkout: "إتمام الطلب (InstaPay)",
        emailPlace: "البريد الإلكتروني",
        passPlace: "كلمة المرور",
        enterBtn: "دخول",
        noAccount: "معندكش حساب؟",
        registerNow: "سجل حساب جديد",
        addToCart: "أضف للسلة +",
        currency: "ج.م",
        langBtnText: "EN",
        rights: "© 2026 MUSCLE FUEL. جميع الحقوق محفوظة.",
        devBy: "برمجة وتطوير",
        devName: "عبدالله عاطف"
    },
    en: {
        login: "Login",
        cart: "Cart",
        heroTitle: "Build Your Physique With Authentic Supplements",
        heroSub: "Whey Protein, Creatine & Pre-Workout with top quality and fast doorstep delivery",
        catAll: "All Products",
        catProtein: "Protein",
        catCreatine: "Creatine",
        catPre: "Pre-Workout",
        catVitamins: "Vitamins & Health",
        cartTitle: "Shopping Cart",
        emptyCart: "Your cart is currently empty",
        total: "Total:",
        checkout: "Checkout (InstaPay)",
        emailPlace: "Email Address",
        passPlace: "Password",
        enterBtn: "Sign In",
        noAccount: "Don't have an account?",
        registerNow: "Register Now",
        addToCart: "Add to Cart +",
        currency: "EGP",
        langBtnText: "عربي",
        rights: "© 2026 MUSCLE FUEL. All rights reserved.",
        devBy: "Developed by",
        devName: "Abdallah Atef"
    }
};

// ==========================================
// 3. قائمة المنتجات المبدئية (لغتين)
// ==========================================
const products = [
    {
        id: 1,
        category: "protein",
        price: 2850,
        name: { ar: "ايزو واي بروتين - 2 كيلو", en: "ISO Whey Protein - 2kg" },
        badge: { ar: "الأكثر مبيعاً", en: "Best Seller" },
        desc: { ar: "27 جرام بروتين صافي لكل سكوب - نكهة الشوكولاتة الغنية", en: "27g pure protein per scoop - Rich Chocolate flavor" },
        image: "https://via.placeholder.com/300x250/121215/22c55e?text=ISO+WHEY+PROTEIN"
    },
    {
        id: 2,
        category: "creatine",
        price: 1150,
        name: { ar: "كرياتين مونوهيدرات - 300 جم", en: "Creatine Monohydrate - 300g" },
        badge: { ar: "قوة وضخامة", en: "Power & Size" },
        desc: { ar: "كرياتين نقي 100% ميكرونايزد لزيادة القوة والريكفري - 60 حصة", en: "100% pure micronized creatine for strength & recovery - 60 servings" },
        image: "https://via.placeholder.com/300x250/121215/22c55e?text=CREATINE+MONO"
    },
    {
        id: 3,
        category: "preworkout",
        price: 1400,
        name: { ar: "بري وورك أوت C4 - طاقة قصوى", en: "C4 Pre-Workout - Extreme Energy" },
        badge: { ar: "طاقة وتركيز", en: "Energy & Focus" },
        desc: { ar: "كافيين وبيتا ألانين لأقصى تركيز وبامب في التمرين - نكهة التوت", en: "Caffeine & Beta-Alanine for maximum focus & pump - Berry flavor" },
        image: "https://via.placeholder.com/300x250/121215/22c55e?text=PRE+WORKOUT"
    },
    {
        id: 4,
        category: "vitamins",
        price: 650,
        name: { ar: "مالتي فيتامين وأوميجا 3 للرياضيين", en: "Athletes Multivitamin & Omega-3" },
        badge: { ar: "صحة ومناعة", en: "Health & Immunity" },
        desc: { ar: "تركيبة شاملة لدعم المفاصل والمناعة والاستشفاء العضلي - 60 كبسولة", en: "Complete formula supporting joints, immunity & muscle recovery - 60 caps" },
        image: "https://via.placeholder.com/300x250/121215/22c55e?text=MULTIVITAMIN"
    }
];

// ==========================================
// 4. متغيرات السلة والعناصر
// ==========================================
let cart = [];
let activeCategory = "all";

const productsList = document.getElementById("products-list");
const cartBtn = document.getElementById("cart-btn");
const cartModal = document.getElementById("cart-modal");
const closeCartBtn = document.getElementById("close-cart");
const cartItemsContainer = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

const authBtn = document.getElementById("login-btn");
const authModal = document.getElementById("auth-modal");
const closeAuthBtn = document.getElementById("close-auth");
const filterBtns = document.querySelectorAll(".filter-btn");

// ==========================================
// 5. دالة تبديل اللغة (عربي / إنجليزي)
// ==========================================
function toggleLanguage() {
    currentLang = currentLang === "ar" ? "en" : "ar";
    const t = translations[currentLang];

    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.getElementById("lang-btn").textContent = t.langBtnText;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (t[key]) el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (t[key]) el.placeholder = t[key];
    });

    renderProducts(activeCategory);
    updateCartUI();
}

// ==========================================
// 6. عرض المنتجات والفلترة
// ==========================================
function renderProducts(category = "all") {
    activeCategory = category;
    productsList.innerHTML = "";
    const t = translations[currentLang];
    
    const filtered = category === "all" 
        ? products 
        : products.filter(p => p.category === category);

    filtered.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            ${product.badge ? `<div class="product-badge">${product.badge[currentLang]}</div>` : ""}
            <img src="${product.image}" alt="${product.name[currentLang]}">
            <h3>${product.name[currentLang]}</h3>
            <p class="product-desc">${product.desc[currentLang]}</p>
            <div class="product-footer">
                <span class="price">${product.price.toLocaleString()} ${t.currency}</span>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">${t.addToCart}</button>
            </div>
        `;
        productsList.appendChild(card);
    });
}

filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts(btn.dataset.category);
    });
});

// ==========================================
// 7. وظائف عربة التسوق (Cart)
// ==========================================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
}

function changeQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }
    updateCartUI();
}

function updateCartUI() {
    const t = translations[currentLang];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `${totalPrice.toLocaleString()} ${t.currency}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p class="empty-msg">${t.emptyCart}</p>`;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #27272a;">
            <div>
                <div style="font-weight:700; font-size:14px;">${item.name[currentLang]}</div>
                <div style="color:#22c55e; font-size:13px;">${item.price.toLocaleString()} ${t.currency}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                <button onclick="changeQuantity(${item.id}, -1)" style="background:#27272a; color:#fff; border:none; width:26px; height:26px; border-radius:6px; cursor:pointer;">-</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)" style="background:#22c55e; color:#000; border:none; width:26px; height:26px; border-radius:6px; font-weight:bold; cursor:pointer;">+</button>
            </div>
        </div>
    `).join("");
}

// ==========================================
// 8. إتمام الطلب (InstaPay + واتساب)
// ==========================================
checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        alert(currentLang === "ar" ? "سلة المشتريات فاضية! اختار مكملاتك الأول 💪" : "Your cart is empty! Choose your supplements first 💪");
        return;
    }

    const customerName = prompt(currentLang === "ar" ? "اكتب اسمك بالكامل:" : "Enter your full name:");
    if (!customerName) return;

    const customerAddress = prompt(currentLang === "ar" ? "اكتب عنوان التوصيل بالتفصيل:" : "Enter your delivery address:");
    if (!customerAddress) return;

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let orderDetails = `مرحباً، عاوز أأكد الأوردر ده من موقع MUSCLE FUEL:%0A%0A`;
    orderDetails += `*الاسم:* ${customerName}%0A`;
    orderDetails += `*العنوان:* ${customerAddress}%0A%0A`;
    orderDetails += `*المنتجات:*%0A`;
    
    cart.forEach(item => {
        orderDetails += `- ${item.name.ar} (العدد: ${item.quantity}) = ${(item.price * item.quantity).toLocaleString()} ج.م%0A`;
    });

    orderDetails += `%0A*الإجمالي المطلوب:* ${totalPrice.toLocaleString()} ج.م%0A`;
    orderDetails += `%0A(هحول المبلغ على InstaPay وأبعت سكرين شوت التحويل هنا حالاً 📸)`;

    window.open(STORE_CONFIG.instapayLink, "_blank");
    const whatsappURL = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${orderDetails}`;
    window.open(whatsappURL, "_blank");
});

// ==========================================
// 9. فتح وقفل النوافذ المنبثقة
// ==========================================
cartBtn.addEventListener("click", () => cartModal.classList.remove("hidden"));
closeCartBtn.addEventListener("click", () => cartModal.classList.add("hidden"));

authBtn.addEventListener("click", () => authModal.classList.remove("hidden"));
closeAuthBtn.addEventListener("click", () => authModal.classList.add("hidden"));

// تشغيل المتجر أول ما يفتح
renderProducts();
