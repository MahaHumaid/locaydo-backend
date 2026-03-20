// =========================================
// LOCAYDO - Complete Frontend App
// Connects to Spring Boot on port 8088
// =========================================

const API_BASE = 'http://localhost:8088/api';

// ===== STATE =====
// مصفوفة عالمية لتتبع الصور المختارة قبل الرفع
let selectedFiles = [];

let state = {
    user: null,
    token: null,
    currentCategory: null,
    currentSellerId: null,
    selectedRating: 0,
    ratingTargetId: null,
    pageHistory: ['home']
};

// ===== CATEGORIES (11 — مطابقة للـ Backend) =====
const CATEGORIES = [
    { value: 'ELECTRONICS',  label: 'إلكترونيات',    icon: '📱', color: '#3b82f6' },
    { value: 'CLOTHING',     label: 'ملابس وأحذية',  icon: '👗', color: '#8b5cf6' },
    { value: 'FURNITURE',    label: 'أثاث ومنزل',    icon: '🛋️', color: '#f59e0b' },
    { value: 'REAL_ESTATE',  label: 'عقارات',         icon: '🏠', color: '#10b981' },
    { value: 'HANDICRAFTS',  label: 'مشغولات يدوية', icon: '🎨', color: '#ec4899' },
    { value: 'FOOD',         label: 'طعام وبقالة',   icon: '🛒', color: '#ef4444' },
    { value: 'BOOKS',        label: 'كتب وتعليم',    icon: '📚', color: '#0ea5e9' },
    { value: 'VEHICLES',     label: 'مركبات',         icon: '🚗', color: '#14b8a6' },
    { value: 'SERVICES',     label: 'خدمات',          icon: '🔧', color: '#6366f1' },
    { value: 'DONATIONS',    label: 'تبرعات',         icon: '🤲', color: '#06b6d4' },
    { value: 'OTHER',        label: 'أخرى',           icon: '📦', color: '#64748b' },
];

const CONDITION_LABELS = {
    NEW: 'جديد', USED_LIKE_NEW: 'مستعمل كالجديد',
    USED_GOOD: 'مستعمل جيد', USED_ACCEPTABLE: 'مستعمل مقبول'
};
const PAYMENT_LABELS = {
    CASH: 'نقداً', BANK_TRANSFER: 'تحويل بنكي', BOTH: 'نقداً أو تحويل'
};
const RATING_LABELS = ['', 'سيء', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز ✨'];

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    loadAuthFromStorage();
    updateNavUI();
    renderHomeCategoriesGrid();

    // Remove splash after 1.5s
    setTimeout(() => {
        const splash = document.getElementById('splash');
        if (splash) {
            splash.style.opacity = '0';
            splash.style.transition = 'opacity 0.5s';
            setTimeout(() => { if (splash.parentNode) splash.remove(); }, 500);
        }
    }, 1500);

    loadLatestProducts();
});

// ===== AUTH STORAGE =====
function loadAuthFromStorage() {
    try {
        const d = JSON.parse(localStorage.getItem('locaydo_auth') || 'null');
        if (d?.token) { state.user = d.user; state.token = d.token; }
    } catch(e) {}
}
function saveAuth(user, token) {
    state.user = user; state.token = token;
    localStorage.setItem('locaydo_auth', JSON.stringify({ user, token }));
}
function clearAuth() {
    state.user = null; state.token = null;
    localStorage.removeItem('locaydo_auth');
}

// ===== API HELPER =====
async function apiCall(method, path, body = null, auth = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && state.token) headers['Authorization'] = 'Bearer ' + state.token;
    
    let res;
    try {
        const opts = { method, headers };
        if (body) opts.body = JSON.stringify(body);
        res = await fetch(API_BASE + path, opts);
    } catch(networkErr) {
        throw new Error('تعذر الاتصال بالسيرفر — تأكد أن المشروع شغال على المنفذ 8088');
    }
    
    if (res.status === 401) {
        // Token expired or invalid - clear auth and redirect to login
        if (auth) {
            clearAuth();
            updateNavUI();
            showPage('login');
            throw new Error('انتهت جلسة الدخول. سجّل دخولك مجدداً.');
        }
        const err = await res.json().catch(() => ({ message: 'غير مصرح' }));
        throw new Error(err.message || 'غير مصرح');
    }
    if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'خطأ في الاتصال' }));
        throw new Error(err.message || 'خطأ في الطلب');
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

// ===== NAVIGATION =====
function showPage(name, pushHistory = true) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById('page-' + name);
    if (!page) return;
    page.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    document.querySelectorAll('.nav-link').forEach(l =>
        l.classList.toggle('active', l.dataset.page === name));

    if (pushHistory) state.pageHistory.push(name);

    switch(name) {
        case 'home':               renderHomeCategoriesGrid(); loadLatestProducts(); break;
        case 'categories':         renderCategoriesPage(); break;
        case 'sellers':            loadSellersPage(); break;
        case 'favorites':          loadFavoritesPage(); break;
        case 'my-products':        loadMyProductsPage(); break;
        case 'profile':            loadProfilePage(); break;
        case 'add-product':        initAddProductPage(); break;
        case 'edit-seller-profile': initEditSellerPage(); break;
    }
}

function goBack() {
    if (state.pageHistory.length > 1) {
        state.pageHistory.pop();
        const prev = state.pageHistory[state.pageHistory.length - 1];
        showPage(prev, false);
    } else {
        showPage('home', false);
    }
}

// ===== NAV UI =====
function updateNavUI() {
    const guest = document.getElementById('guestActions');
    const user  = document.getElementById('userActions');
    if (state.user) {
        guest?.classList.add('hidden');
        user?.classList.remove('hidden');
        const init = document.getElementById('userInitial');
        if (init) init.textContent = state.user.username?.[0]?.toUpperCase() || 'م';
    } else {
        guest?.classList.remove('hidden');
        user?.classList.add('hidden');
    }
}

function toggleNav() {
    document.getElementById('navLinks')?.classList.toggle('open');
}
function toggleUserMenu() {
    document.getElementById('userDropdown')?.classList.toggle('open');
}
function toggleSearch() {
    document.getElementById('searchBar')?.classList.toggle('open');
}
function togglePw(id) {
    const inp = document.getElementById(id);
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
}

// ===== HOME =====
function renderHomeCategoriesGrid() {
    const grid = document.getElementById('homeCategoriesGrid');
    if (!grid) return;
    grid.innerHTML = CATEGORIES.map(c => `
        <div class="category-card" onclick="showCategoryPage('${c.value}')" style="--cat-color:${c.color}">
            <div class="category-icon">${c.icon}</div>
            <div class="category-name">${c.label}</div>
        </div>`).join('');
}

async function loadLatestProducts() {
    const grid = document.getElementById('latestProductsGrid');
    if (!grid) return;
    grid.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        const products = await apiCall('GET', '/products');
        if (!products || !products.length) {
            grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">📦</div><h3>لا توجد منتجات بعد</h3><p>كن أول من يضيف منتجاً!</p></div>';
            return;
        }
        grid.innerHTML = products.slice(0, 8).map(p => renderProductCard(p)).join('');
    } catch(e) {
        grid.innerHTML = `<div class="empty-state">
            <div style="font-size:3rem">⚠️</div>
            <h3>تعذر الاتصال بالخادم</h3>
            <p style="color:#94a3b8;font-size:.9rem">تأكد من تشغيل Spring Boot على المنفذ 8088</p>
            <button class="btn btn-primary" style="margin-top:1rem" onclick="loadLatestProducts()">إعادة المحاولة</button>
        </div>`;
    }
}

// ===== CATEGORIES =====
async function renderCategoriesPage() {
    const grid = document.getElementById('categoriesFullGrid');
    if (!grid) return;
    try {
        const products = await apiCall('GET', '/products');
        const counts = {};
        products?.forEach(p => { counts[p.category] = (counts[p.category]||0) + 1; });
        grid.innerHTML = CATEGORIES.map(c => `
            <div class="category-card" onclick="showCategoryPage('${c.value}')" style="--cat-color:${c.color}">
                <div class="category-icon" style="font-size:2.5rem">${c.icon}</div>
                <div class="category-name">${c.label}</div>
                <div style="color:#94a3b8;font-size:.85rem;margin-top:.25rem">${counts[c.value]||0} منتج</div>
            </div>`).join('');
    } catch(e) {
        grid.innerHTML = CATEGORIES.map(c => `
            <div class="category-card" onclick="showCategoryPage('${c.value}')" style="--cat-color:${c.color}">
                <div class="category-icon" style="font-size:2.5rem">${c.icon}</div>
                <div class="category-name">${c.label}</div>
            </div>`).join('');
    }
}

function showCategoryPage(category) {
    if (!category) return;
    state.currentCategory = category;
    const cat = CATEGORIES.find(c => c.value === category);
    document.getElementById('categoryTitle').textContent = (cat?.icon||'') + ' ' + (cat?.label||category);
    const search = document.getElementById('categorySearch');
    const loc = document.getElementById('locationFilter');
    if (search) search.value = '';
    if (loc) loc.value = '';
    showPage('category-products');
    loadCategoryProducts(category, '', '');
}

async function loadCategoryProducts(category, keyword='', location='') {
    const grid = document.getElementById('categoryProductsGrid');
    if (!grid) return;
    if (!category) {
        grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">📦</div><h3>اختر قسماً</h3></div>';
        return;
    }
    grid.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        let url = `/products/category/${encodeURIComponent(category)}`;
        if (location) url += `?location=${encodeURIComponent(location)}`;
        let products = await apiCall('GET', url);
        if (!Array.isArray(products)) products = [];
        if (keyword) products = products.filter(p =>
            p.name.toLowerCase().includes(keyword.toLowerCase()) ||
            p.description.toLowerCase().includes(keyword.toLowerCase()));
        grid.innerHTML = products.length
            ? products.map(p => renderProductCard(p)).join('')
            : '<div class="empty-state"><div style="font-size:3rem">📭</div><h3>لا توجد منتجات في هذا القسم</h3></div>';
    } catch(e) {
        grid.innerHTML = `<div class="empty-state">
            <div style="font-size:3rem">⚠️</div>
            <h3>خطأ في التحميل</h3>
            <p style="color:#94a3b8;font-size:.85rem">${e.message||'تعذر الاتصال بالخادم'}</p>
            <button class="btn btn-primary" style="margin-top:1rem" onclick="loadCategoryProducts('${category||''}','','')">إعادة المحاولة</button>
        </div>`;
    }
}

function filterCategoryProducts(keyword) {
    const loc = document.getElementById('locationFilter')?.value || '';
    loadCategoryProducts(state.currentCategory, keyword, loc);
}
function filterByLocation(loc) {
    const kw = document.getElementById('categorySearch')?.value || '';
    loadCategoryProducts(state.currentCategory, kw, loc);
}

// ===== SEARCH =====
function handleSearch(value) { /* live - handled on button */ }
async function performSearch() {
    const q = document.getElementById('globalSearch')?.value?.trim();
    if (!q) return;
    document.getElementById('searchBar')?.classList.remove('open');
    document.getElementById('categoryTitle').textContent = `🔍 نتائج: "${q}"`;
    state.currentCategory = null;
    showPage('category-products');
    const grid = document.getElementById('categoryProductsGrid');
    grid.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8">⏳ جارٍ البحث...</div>';
    try {
        const products = await apiCall('GET', `/products/search?keyword=${encodeURIComponent(q)}`);
        grid.innerHTML = products.length
            ? products.map(p => renderProductCard(p)).join('')
            : `<div class="empty-state"><div style="font-size:3rem">🔍</div><h3>لا نتائج لـ "${q}"</h3></div>`;
    } catch(e) {
        grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">⚠️</div><h3>خطأ في البحث</h3></div>';
    }
}

// ===== PRODUCT CARD =====
function renderProductCard(p, myOwn = false) {
    const cat = CATEGORIES.find(c => c.value === p.category);
    const imgSrc = p.imageUrls?.length ? (p.imageUrls[0].startsWith('http') ? p.imageUrls[0] : 'http://localhost:8088' + p.imageUrls[0]) : '';
    const img = imgSrc
        ? `<img src="${imgSrc}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextSibling.style.display='flex'">`
        : '';
    const fallback = `<div style="display:${img?'none':'flex'};align-items:center;justify-content:center;font-size:3rem;height:100%">${cat?.icon||'📦'}</div>`;
    const isSold = p.status === 'SOLD';

    if (myOwn) {
        return `
        <div class="product-card" style="display:flex;gap:1rem;align-items:center;padding:1rem">
            <div class="product-image" style="width:70px;height:70px;border-radius:8px;overflow:hidden;flex-shrink:0;background:#f1f5f9;display:flex;align-items:center;justify-content:center">
                ${img}${fallback}
            </div>
            <div style="flex:1;min-width:0">
                <div style="font-weight:700;margin-bottom:.25rem">${p.name}</div>
                <div style="color:#2563eb;font-weight:700">₪ ${Number(p.price).toLocaleString()}</div>
                <div style="color:#94a3b8;font-size:.8rem">📍 ${p.location} · ${CONDITION_LABELS[p.condition]||p.condition}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:.5rem;flex-shrink:0">
                <button class="btn ${isSold?'btn-ghost':'btn-primary'}" style="font-size:.8rem;padding:.3rem .7rem"
                        onclick="toggleProductStatus(${p.id},'${isSold?'AVAILABLE':'SOLD'}')">
                    ${isSold?'✅ متاح':'🔴 مباع'}
                </button>
                <button class="btn btn-ghost" style="font-size:.8rem;padding:.3rem .7rem;color:#ef4444"
                        onclick="deleteMyProduct(${p.id})">🗑️ حذف</button>
            </div>
        </div>`;
    }

    return `
    <div class="product-card" onclick="showProductDetail(${p.id})" style="cursor:pointer">
        <div class="product-image" style="background:#f1f5f9;position:relative">
            ${img}${fallback}
            ${isSold ? '<div style="position:absolute;top:.5rem;right:.5rem;background:#ef4444;color:white;padding:.2rem .6rem;border-radius:20px;font-size:.75rem;font-weight:700">مباع</div>' : ''}
            <button onclick="toggleFavProduct(event,${p.id})" style="position:absolute;top:.5rem;left:.5rem;background:rgba(255,255,255,.9);border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center">
                ${isFavoriteProduct(p.id)?'❤️':'🤍'}
            </button>
        </div>
        <div class="product-info">
            <div class="product-name">${p.name}</div>
            <div class="product-price">₪ ${p.price > 0 ? Number(p.price).toLocaleString() : 'مجاني'}</div>
            <div class="product-meta">
                <span>📍 ${p.location}</span>
                <span>${PAYMENT_LABELS[p.paymentMethod]||''}</span>
            </div>
        </div>
    </div>`;
}

// ===== PRODUCT DETAIL =====
async function showProductDetail(productId) {
    showPage('product');
    const container = document.getElementById('productDetail');
    container.innerHTML = '<div style="text-align:center;padding:3rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        const p = await apiCall('GET', `/products/${productId}`);
        const cat = CATEGORIES.find(c => c.value === p.category);
        const _imgs = (p.imageUrls||[]).map(u => u.startsWith('http') ? u : 'http://localhost:8088' + u);
        let img;
        if (_imgs.length === 0) {
            img = `<div style="height:220px;background:#f1f5f9;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:6rem">${cat?.icon||'📦'}</div>`;
        } else if (_imgs.length === 1) {
            img = `<img src="${_imgs[0]}" alt="${p.name}" style="width:100%;height:300px;object-fit:cover;border-radius:12px" onerror="this.src=''">`;
        } else {
            const thumbs = _imgs.map((u, i) => `<img src="${u}"
                onclick="document.getElementById('_mainImg').src='${u}';document.querySelectorAll('._thumb').forEach((t,ti)=>t.style.border=ti===${i}?'2px solid #2563eb':'2px solid #e2e8f0')"
                class="_thumb"
                style="width:68px;height:68px;object-fit:cover;border-radius:8px;cursor:pointer;flex-shrink:0;border:${i===0?'2px solid #2563eb':'2px solid #e2e8f0'}">`).join('');
            img = `<div>
                <img id="_mainImg" src="${_imgs[0]}" alt="${p.name}"
                     style="width:100%;height:300px;object-fit:cover;border-radius:12px;margin-bottom:.75rem"
                     onerror="this.src=''">
                <div style="display:flex;gap:.5rem;overflow-x:auto;padding-bottom:.25rem">${thumbs}</div>
            </div>`;
        }

        // WhatsApp link — واتساب فقط بدون اتصال
        const waPhone = (p.sellerContact||'').replace(/^0/,'970').replace(/\D/g,'');
        const waMsg = encodeURIComponent(`مرحباً، رأيت منتجك "${p.name}" على Locaydo وأريد الاستفسار`);
        const waLink = `https://wa.me/${waPhone}?text=${waMsg}`;

        const sellerAvatar = p.sellerImageUrl
            ? `<img src="${p.sellerImageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
            : `<span style="font-size:1.5rem;font-weight:700;color:white">${p.sellerName?.[0]||'B'}</span>`;

        container.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;align-items:start">
            <div>
                ${img}
            </div>
            <div>
                <h1 style="margin:0 0 .5rem;font-size:1.5rem">${p.name}</h1>
                <div style="font-size:1.75rem;font-weight:900;color:#2563eb;margin-bottom:1rem">
                    ₪ ${p.price > 0 ? Number(p.price).toLocaleString() : 'مجاني'}
                </div>
                <p style="color:#475569;line-height:1.7;margin-bottom:1.5rem">${p.description}</p>

                <div style="background:#f8fafc;border-radius:10px;padding:1rem;margin-bottom:1.5rem">
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem">
                        <div><span style="color:#94a3b8;font-size:.85rem">القسم</span><div style="font-weight:600">${cat?.icon||''} ${cat?.label||p.category}</div></div>
                        <div><span style="color:#94a3b8;font-size:.85rem">الحالة</span><div style="font-weight:600">${CONDITION_LABELS[p.condition]||p.condition}</div></div>
                        <div><span style="color:#94a3b8;font-size:.85rem">الموقع</span><div style="font-weight:600">📍 ${p.location}</div></div>
                        <div><span style="color:#94a3b8;font-size:.85rem">الدفع</span><div style="font-weight:600">${PAYMENT_LABELS[p.paymentMethod]||p.paymentMethod}</div></div>
                        <div><span style="color:#94a3b8;font-size:.85rem">التوفر</span>
                            <div style="font-weight:600;color:${p.status==='AVAILABLE'?'#10b981':'#ef4444'}">
                                ${p.status==='AVAILABLE'?'✅ متاح':'🔴 مباع'}
                            </div>
                        </div>
                    </div>
                </div>

                <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:1rem;margin-bottom:1.5rem">
                    <div style="font-size:.85rem;color:#64748b;margin-bottom:.75rem">معلومات البائع</div>
                    <div style="display:flex;align-items:center;gap:.875rem">
                        <div onclick="showSellerProfile(${p.sellerId})" style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;overflow:hidden">
                            ${sellerAvatar}
                        </div>
                        <div>
                            <div onclick="showSellerProfile(${p.sellerId})" style="font-weight:700;cursor:pointer;color:#2563eb">${p.sellerName||'بائع'}</div>
                            <div style="font-size:.85rem;color:#94a3b8">${renderStars(p.sellerRating||0)} ${(p.sellerRating||0).toFixed(1)} (${p.sellerTotalRatings||0} تقييم)</div>
                        </div>
                    </div>
                </div>

                <!-- واتساب فقط — بدون اتصال -->
                <a href="${waLink}" target="_blank" rel="noopener" class="whatsapp-btn" style="display:inline-flex;align-items:center;gap:.6rem;margin-bottom:1rem;width:100%;justify-content:center;text-decoration:none">
                    <svg viewBox="0 0 24 24" style="width:22px;height:22px;fill:white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>

                <div style="display:flex;gap:.75rem;flex-wrap:wrap">
                    <button class="btn btn-ghost" onclick="toggleFavProduct(event,${p.id})">
                        ${isFavoriteProduct(p.id)?'❤️ في المفضلة':'🤍 أضف للمفضلة'}
                    </button>
                    <button class="btn btn-ghost" onclick="shareProduct(${p.id})">📤 مشاركة</button>
                    ${state.user?`<button class="btn btn-ghost" onclick="openRatingModal(${p.sellerId},'${(p.sellerName||'').replace(/'/g,"\\'")}')">⭐ تقييم البائع</button>`:''}
                </div>
            </div>
        </div>
        <style>@media(max-width:768px){.product-detail-grid{grid-template-columns:1fr!important}}</style>`;
    } catch(e) {
        container.innerHTML = '<div class="empty-state"><div style="font-size:3rem">❌</div><h3>تعذر تحميل المنتج</h3></div>';
    }
}

// ===== SELLERS =====
async function loadSellersPage() {
    const grid = document.getElementById('sellersGrid');
    if (!grid) return;
    grid.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        const sellers = await apiCall('GET', '/sellers');
        renderSellersList(sellers||[]);
    } catch(e) {
        grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">⚠️</div><h3>خطأ في التحميل</h3></div>';
    }
}

function renderSellersList(sellers) {
    const grid = document.getElementById('sellersGrid');
    if (!grid) return;
    if (!sellers.length) {
        grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">👤</div><h3>لا يوجد بائعون بعد</h3></div>';
        return;
    }
    grid.innerHTML = sellers.map(s => {
        const avatar = s.profileImageUrl
            ? `<img src="${s.profileImageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
            : `<span style="font-size:1.5rem;color:white;font-weight:700">${s.fullName?.[0]||'B'}</span>`;
        return `
        <div class="seller-card" onclick="showSellerProfile(${s.id})">
            <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;overflow:hidden">
                ${avatar}
            </div>
            <div style="font-weight:700;font-size:1rem;margin-bottom:.25rem">${s.fullName}</div>
            <div style="color:#94a3b8;font-size:.85rem;margin-bottom:.5rem">${renderStars(s.averageRating||0)} ${(s.averageRating||0).toFixed(1)} (${s.totalRatings||0})</div>
            <div style="color:#2563eb;font-size:.85rem;font-weight:600;margin-bottom:1rem">${s.availableProducts||0} منتج متاح</div>
            <button class="btn btn-ghost" style="width:100%;font-size:.85rem" onclick="toggleFavSeller(event,${s.id})">
                ${isFavoriteSeller(s.id)?'❤️ مفضل':'🤍 أضف للمفضلة'}
            </button>
        </div>`;
    }).join('');
}

async function searchSellers(query) {
    if (!query.trim()) { loadSellersPage(); return; }
    try {
        const sellers = await apiCall('GET', `/sellers/search?name=${encodeURIComponent(query)}`);
        renderSellersList(sellers||[]);
    } catch(e) {}
}

async function showSellerProfile(sellerId) {
    state.currentSellerId = sellerId;
    showPage('seller-profile');
    const container = document.getElementById('sellerProfileContent');
    container.innerHTML = '<div style="text-align:center;padding:3rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        const [seller, products] = await Promise.all([
            apiCall('GET', `/sellers/${sellerId}`),
            apiCall('GET', `/products/seller/${sellerId}`)
        ]);
        const available = (products||[]).filter(p => p.status==='AVAILABLE');
        const sold      = (products||[]).filter(p => p.status==='SOLD');
        const isFav = isFavoriteSeller(seller.id);
        const avatar = seller.profileImageUrl
            ? `<img src="${seller.profileImageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
            : `<span style="font-size:2.5rem;color:white;font-weight:900">${seller.fullName?.[0]||'B'}</span>`;
        const waPhone = (seller.contactNumber||'').replace(/^0/,'970').replace(/\D/g,'');
        const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent('مرحباً من Locaydo!')}`;

        container.innerHTML = `
        <div style="background:linear-gradient(135deg,#1e40af,#2563eb);padding:2rem;color:white">
            <div style="max-width:900px;margin:0 auto;display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap">
                <div style="width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,.2);border:3px solid rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden">
                    ${avatar}
                </div>
                <div>
                    <div style="font-size:1.5rem;font-weight:900">${seller.fullName}</div>
                    <div style="opacity:.85;margin:.25rem 0 1rem">${renderStars(seller.averageRating||0)} ${(seller.averageRating||0).toFixed(1)} من 5 (${seller.totalRatings||0} تقييم)</div>
                    <div style="display:flex;gap:.75rem;flex-wrap:wrap">
                        <a href="${waLink}" target="_blank" rel="noopener" class="whatsapp-btn" style="text-decoration:none">
                            <svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                            واتساب
                        </a>
                        <button class="btn" style="background:rgba(255,255,255,.15);color:white;border:1px solid rgba(255,255,255,.3)" onclick="toggleFavSeller(event,${seller.id})">
                            ${isFav?'❤️ في المفضلة':'🤍 أضف للمفضلة'}
                        </button>
                        ${state.user?`<button class="btn" style="background:rgba(255,255,255,.15);color:white;border:1px solid rgba(255,255,255,.3)" onclick="openRatingModal(${seller.id},'${seller.fullName.replace(/'/g,"\\'")}')">⭐ تقييم</button>`:''}
                    </div>
                </div>
            </div>
        </div>
        <div style="max-width:900px;margin:0 auto;padding:1.5rem 1rem">
            <div class="tabs" style="margin-bottom:1.5rem">
                <button class="tab-btn active" onclick="switchSellerTab('available',this)">المتاح (${available.length})</button>
                <button class="tab-btn" onclick="switchSellerTab('sold',this)">المباع (${sold.length})</button>
            </div>
            <div id="sellerAvailable" class="products-grid">
                ${available.length ? available.map(p=>renderProductCard(p)).join('') : '<div class="empty-state"><div style="font-size:3rem">📦</div><h3>لا توجد منتجات متاحة</h3></div>'}
            </div>
            <div id="sellerSold" class="products-grid" style="display:none">
                ${sold.length ? sold.map(p=>renderProductCard(p)).join('') : '<div class="empty-state"><div style="font-size:3rem">✅</div><h3>لا توجد منتجات مباعة</h3></div>'}
            </div>
        </div>`;
    } catch(e) {
        container.innerHTML = '<div class="empty-state" style="padding:3rem"><div style="font-size:3rem">❌</div><h3>تعذر تحميل ملف البائع</h3></div>';
    }
}

function switchSellerTab(tab, btn) {
    document.querySelectorAll('.products-tab-btn, .tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('sellerAvailable').style.display = tab==='available' ? 'grid' : 'none';
    document.getElementById('sellerSold').style.display = tab==='sold' ? 'grid' : 'none';
}

// ===== FAVORITES =====
function getFavoriteProducts() { try { return JSON.parse(localStorage.getItem('fav_products')||'[]'); } catch(e) { return []; } }
function getFavoriteSellers()  { try { return JSON.parse(localStorage.getItem('fav_sellers') ||'[]'); } catch(e) { return []; } }
function isFavoriteProduct(id) { return getFavoriteProducts().includes(id); }
function isFavoriteSeller(id)  { return getFavoriteSellers().includes(id); }

function toggleFavProduct(e, productId) {
    e.stopPropagation();
    if (!state.user) { showPage('login'); return; }
    const favs = getFavoriteProducts();
    const idx = favs.indexOf(productId);
    const isNowFav = idx === -1;
    if (isNowFav) { favs.push(productId); showToast('❤️ أضيف للمنتجات المفضلة'); }
    else { favs.splice(idx, 1); showToast('✕ حذف من المنتجات المفضلة'); }
    localStorage.setItem('fav_products', JSON.stringify(favs));
    // ✅ تحديث أيقونة القلب فوراً بدون إعادة تحميل
    const btn = e.currentTarget || e.target;
    if (btn) btn.textContent = isNowFav ? '❤️' : '🤍';
    // Sync with backend
    if (state.token) apiCall('POST', `/favorites/products/${productId}`, null, true).catch(()=>{});
}

function toggleFavSeller(e, sellerId) {
    if (e) e.stopPropagation();
    if (!state.user) { showPage('login'); return; }
    const favs = getFavoriteSellers();
    const idx = favs.indexOf(sellerId);
    const isNowFav = idx === -1;
    if (isNowFav) { favs.push(sellerId); showToast('❤️ أضيف للبائعين المفضلين'); }
    else { favs.splice(idx, 1); showToast('✕ حذف من البائعين المفضلين'); }
    localStorage.setItem('fav_sellers', JSON.stringify(favs));
    // ✅ تحديث أيقونة القلب فوراً
    if (e) {
        const btn = e.currentTarget || e.target;
        if (btn && btn.tagName === 'BUTTON') {
            btn.textContent = isNowFav ? '❤️ في المفضلة' : '🤍 أضف للمفضلة';
        }
    }
    if (state.token) apiCall('POST', `/favorites/sellers/${sellerId}`, null, true).catch(()=>{});
}

async function loadFavoritesPage() {
    if (!state.user) { showPage('login'); return; }
    try {
        const [favProds, favSels] = await Promise.all([
            apiCall('GET', '/favorites/products', null, true),
            apiCall('GET', '/favorites/sellers', null, true)
        ]);
        // Sync local storage with server
        localStorage.setItem('fav_products', JSON.stringify((favProds||[]).map(p=>p.id)));
        localStorage.setItem('fav_sellers',  JSON.stringify((favSels ||[]).map(s=>s.id)));

        document.getElementById('favProductsGrid').innerHTML = (favProds||[]).length
            ? (favProds||[]).map(p=>renderProductCard(p)).join('')
            : '<div class="empty-state"><div style="font-size:3rem">🤍</div><h3>لا توجد منتجات مفضلة</h3></div>';

        document.getElementById('favSellersGrid').innerHTML = (favSels||[]).length
            ? (favSels||[]).map(s=>`
                <div class="seller-card" onclick="showSellerProfile(${s.id})">
                    <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;margin:0 auto .75rem;overflow:hidden">
                        ${s.profileImageUrl?`<img src="${s.profileImageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:`<span style="color:white;font-weight:700;font-size:1.25rem">${s.fullName?.[0]||'B'}</span>`}
                    </div>
                    <div style="font-weight:700">${s.fullName}</div>
                    <div style="color:#94a3b8;font-size:.85rem">${renderStars(s.averageRating||0)} ${(s.averageRating||0).toFixed(1)}</div>
                    <button class="btn btn-ghost" style="width:100%;margin-top:.75rem;font-size:.85rem" onclick="toggleFavSeller(event,${s.id});loadFavoritesPage()">❤️ إزالة</button>
                </div>`).join('')
            : '<div class="empty-state"><div style="font-size:3rem">🤍</div><h3>لا يوجد بائعون مفضلون</h3></div>';
    } catch(e) {
        document.getElementById('favProductsGrid').innerHTML = '<div class="empty-state"><div style="font-size:3rem">⚠️</div><h3>خطأ في التحميل</h3></div>';
    }
}

function switchFavTab(tab) {
    document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active',(i===0&&tab==='products')||(i===1&&tab==='sellers')));
    document.getElementById('favProductsTab').classList.toggle('active', tab==='products');
    document.getElementById('favSellersTab').classList.toggle('active', tab==='sellers');
}

// ===== AUTH =====
async function handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('loginBtn');
    const errEl = document.getElementById('loginError');
    btn.textContent = 'جارٍ الدخول...'; btn.disabled = true;
    errEl?.classList.add('hidden');
    try {
        const data = await apiCall('POST', '/auth/login', {
            email:    document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        });
        saveAuth({ id:data.userId, username:data.username, email:data.email,
                   hasSellerProfile:data.hasSellerProfile, sellerId:data.sellerId }, data.token);
        updateNavUI();
        showToast('✅ أهلاً ' + data.username + '!');
        showPage('home');
    } catch(err) {
        const msg = err.message || 'خطأ في تسجيل الدخول. تأكد من البريد وكلمة المرور.';
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
    } finally { btn.textContent = 'دخول'; btn.disabled = false; }
}

async function handleRegister(e) {
    e.preventDefault();
    const btn = document.getElementById('registerBtn');
    const errEl = document.getElementById('registerError');
    const pw  = document.getElementById('regPassword').value;
    const cpw = document.getElementById('regConfirmPassword').value;
    if (pw !== cpw) {
        if (errEl) { errEl.textContent = 'كلمتا المرور غير متطابقتين'; errEl.classList.remove('hidden'); }
        return;
    }
    const username = document.getElementById('regUsername').value;
    const email    = document.getElementById('regEmail').value;
    btn.textContent = 'جارٍ إنشاء الحساب...'; btn.disabled = true;
    errEl?.classList.add('hidden');
    try {
        // Step 1: Register
        await apiCall('POST', '/auth/register', {
            username, email, password: pw, confirmPassword: cpw
        });
        // Step 2: Auto-login immediately
        try {
            const loginData = await apiCall('POST', '/auth/login', { email, password: pw });
            saveAuth({
                id: loginData.userId,
                username: loginData.username,
                email: loginData.email,
                hasSellerProfile: loginData.hasSellerProfile,
                sellerId: loginData.sellerId
            }, loginData.token);
            updateNavUI();
            showToast('✅ أهلاً ' + loginData.username + '! أكمل إنشاء ملف البائع لتبدأ البيع.');
            // أول مرة — أرسل للمستخدم لإنشاء ملف البائع
            showPage('create-seller-profile');
        } catch (loginErr) {
            showToast('✅ تم إنشاء الحساب! سجّل دخولك الآن.');
            showPage('login');
        }
    } catch(err) {
        const msg = err.message || 'خطأ في إنشاء الحساب';
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
    } finally {
        btn.textContent = 'إنشاء الحساب'; btn.disabled = false;
    }
}

function logout() {
    clearAuth(); updateNavUI();
    document.getElementById('userDropdown')?.classList.remove('open');
    showToast('👋 تم تسجيل الخروج');
    showPage('home');
}

// ===== SELLER PROFILE CREATION =====
async function handleCreateSellerProfile(e) {
    e.preventDefault();
    if (!state.user) { showPage('login'); return; }
    const btn = e.target.querySelector('button[type=submit]');
    const errEl = document.getElementById('sellerProfileError');
    if (errEl) errEl.classList.add('hidden');
    btn.disabled = true; btn.textContent = 'جارٍ الإنشاء...';
    try {
        const _prefix = document.getElementById('phonePrefix')?.value || '+970';
        const _phone  = document.getElementById('sellerPhone').value.trim().replace(/^0+/, '');
        const _full   = _prefix + _phone;
        // Upload avatar if selected
        let _avatarUrl = null;
        const _avatarInput = document.getElementById('sellerAvatar');
        if (_avatarInput?.files?.length > 0) {
            try { _avatarUrl = await uploadImageFile(_avatarInput.files[0]); } catch(e) {}
        }
        const seller = await apiCall('POST', '/sellers', {
            fullName:        document.getElementById('sellerName').value.trim(),
            contactNumber:   _full,
            profileImageUrl: _avatarUrl
        }, true);
        // Update state permanently
        state.user.hasSellerProfile = true;
        state.user.sellerId = seller.id;
        saveAuth(state.user, state.token);
        showToast('✅ تم إنشاء ملف البائع! يمكنك الآن نشر منتجاتك.');
        e.target.reset();
        // انتقل مباشرة لصفحة إضافة منتج
        showPage('add-product');
    } catch(err) {
        const msg = err.message || 'خطأ في الإنشاء';
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
    } finally { btn.disabled = false; btn.textContent = 'إنشاء الملف'; }
}

// ===== ADD PRODUCT =====
async function initAddProductPage() {
    if (!state.user) { showPage('login'); return; }
    const alertEl = document.getElementById('sellerProfileAlert');
    const form    = document.getElementById('addProductForm');

    // دائماً تحقق من السيرفر عشان نضمن دقة البيانات
    try {
        const seller = await apiCall('GET', '/sellers/me', null, true);
        if (seller && seller.id) {
            // المستخدم عنده ملف بائع — حدّث الـ state واعرض الفورم
            state.user.hasSellerProfile = true;
            state.user.sellerId = seller.id;
            saveAuth(state.user, state.token);
            if (alertEl) alertEl.classList.add('hidden');
            if (form) form.style.display = 'block';
            // reset الصور كل مرة نفتح الصفحة
            selectedFiles = [];
            renderImagePreview();
        } else {
            throw new Error('no seller');
        }
    } catch(e) {
        // ما عنده ملف بائع — اعرض رسالة الإنشاء
        if (alertEl) alertEl.classList.remove('hidden');
        if (form) form.style.display = 'none';
    }
}

// ===== رفع صورة واحدة للسيرفر وإرجاع الرابط =====
async function uploadImageFile(file) {
    if (!state.token) {
        throw new Error('يجب تسجيل الدخول أولاً قبل رفع الصور');
    }
    var formData = new FormData();
    formData.append('file', file);
    
    var res;
    try {
        res = await fetch('http://localhost:8088/api/upload/image', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + state.token },
            body: formData
        });
    } catch(e) {
        throw new Error('تعذر الاتصال بالسيرفر. تأكد أن المشروع شغال على المنفذ 8088');
    }
    
    if (res.status === 401 || res.status === 403) {
        throw new Error('انتهت جلسة الدخول. أعد تسجيل الدخول');
    }
    if (!res.ok) {
        var errText = '';
        try { errText = await res.text(); } catch(e) {}
        throw new Error('فشل رفع الصورة (' + res.status + '). ' + errText);
    }
    
    var data;
    try {
        data = await res.json();
    } catch(e) {
        throw new Error('استجابة غير صالحة من السيرفر');
    }
    
    if (!data.url) throw new Error('السيرفر لم يرجع رابط الصورة');
    return data.url;
}


async function handleAddProduct(e) {
    e.preventDefault();
    if (!state.user) { showPage('login'); return; }
    const btn = e.target.querySelector('button[type=submit]');
    const errEl = document.getElementById('addProductError');
    btn.disabled = true; btn.textContent = '⏳ جارٍ النشر...';
    if (errEl) errEl.classList.add('hidden');
    try {
        const priceVal    = document.getElementById('prodPrice').value;
        const categoryVal = document.getElementById('prodCategory').value;
        const conditionVal= document.getElementById('prodCondition').value;
        const paymentVal  = document.getElementById('prodPayment').value;
        const locationVal = document.getElementById('prodLocation').value;

        if (!categoryVal)  throw new Error('الرجاء اختيار القسم');
        if (!conditionVal) throw new Error('الرجاء اختيار حالة المنتج');
        if (!paymentVal)   throw new Error('الرجاء اختيار طريقة الدفع');
        if (!locationVal)  throw new Error('الرجاء اختيار الموقع');

        // ===== رفع الصور أولاً =====
        const imageUrls = [];
        if (selectedFiles.length > 0) {
            btn.textContent = '📤 جارٍ رفع الصور (' + selectedFiles.length + ')...';
            for (var si = 0; si < selectedFiles.length; si++) {
                const url = await uploadImageFile(selectedFiles[si]);
                imageUrls.push(url);
            }
        }

        btn.textContent = '⏳ جارٍ النشر...';
        const addedCategory = categoryVal;

        await apiCall('POST', '/products', {
            name:          document.getElementById('prodName').value.trim(),
            description:   document.getElementById('prodDesc').value.trim(),
            price:         parseFloat(priceVal) >= 0 ? parseFloat(priceVal) : 0,
            category:      categoryVal,
            condition:     conditionVal,
            paymentMethod: paymentVal,
            location:      locationVal,
            imageUrls:     imageUrls   // ✅ الصور الحقيقية
        }, true);

        showToast('🚀 تم نشر المنتج بنجاح!');
        e.target.reset();
        selectedFiles = [];
        renderImagePreview();
        if (addedCategory) showCategoryPage(addedCategory);
        else showPage('home');
    } catch(err) {
        const msg = err.message || 'خطأ في نشر المنتج. تأكد من ملء جميع الحقول.';
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
        console.error('Add product error:', err);
    } finally {
        btn.disabled = false; btn.textContent = 'نشر المنتج';
    }
}

// ===== MY PRODUCTS =====
async function loadMyProductsPage() {
    if (!state.user) { showPage('login'); return; }
    const grid = document.getElementById('myProductsGrid');
    if (!grid) return;
    grid.innerHTML = '<div style="text-align:center;padding:2rem;color:#94a3b8">⏳ جارٍ التحميل...</div>';
    try {
        // First check if user has seller profile
        let products = [];
        try {
            products = await apiCall('GET', '/products/my', null, true) || [];
        } catch(apiErr) {
            // If no seller profile, show create profile prompt
            if (apiErr.message && apiErr.message.includes('ملف البائع')) {
                grid.innerHTML = `<div class="empty-state">
                    <div style="font-size:3rem">🏪</div>
                    <h3>يجب إنشاء ملف البائع أولاً</h3>
                    <button class="btn btn-primary" style="margin-top:1rem" onclick="showPage('create-seller-profile')">إنشاء ملف البائع</button>
                </div>`;
                return;
            }
            throw apiErr;
        }
        grid.innerHTML = (products||[]).length
            ? (products||[]).map(p=>renderProductCard(p,true)).join('')
            : `<div class="empty-state"><div style="font-size:3rem">📦</div><h3>لا توجد منتجات بعد</h3>
               <button class="btn btn-primary" style="margin-top:1rem" onclick="showPage('add-product')">+ أضف منتجك الأول</button></div>`;
    } catch(e) {
        grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">⚠️</div><h3>خطأ في التحميل</h3></div>';
    }
}

async function toggleProductStatus(id, newStatus) {
    try {
        await apiCall('PATCH', `/products/${id}/status`, { status: newStatus }, true);
        showToast('✅ تم تغيير حالة المنتج');
        loadMyProductsPage();
    } catch(e) { showToast('❌ ' + e.message); }
}

async function deleteMyProduct(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    try {
        await apiCall('DELETE', `/products/${id}`, null, true);
        showToast('✅ تم حذف المنتج');
        loadMyProductsPage();
    } catch(e) { showToast('❌ ' + e.message); }
}

// ===== PROFILE =====
// ===== EDIT SELLER PROFILE =====
let _editAvatarFile = null;
let _editAvatarRemoved = false;

async function initEditSellerPage() {
    if (!state.user) { showPage('login'); return; }
    _editAvatarFile = null;
    _editAvatarRemoved = false;
    try {
        const s = await apiCall('GET', '/sellers/me', null, true);
        // Fill form with current data
        const nameEl   = document.getElementById('editSellerName');
        const phoneEl  = document.getElementById('editSellerPhone');
        const prefixEl = document.getElementById('editPhonePrefix');
        const avatarEl = document.getElementById('editAvatarPreview');
        const xBtn     = document.getElementById('removeEditAvatarBtn');

        if (nameEl) nameEl.value = s.fullName || '';

        // Split phone number into prefix + number
        const num = s.contactNumber || '';
        if (num.startsWith('+972')) {
            if (prefixEl) prefixEl.value = '+972';
            if (phoneEl)  phoneEl.value  = num.replace('+972', '');
        } else {
            if (prefixEl) prefixEl.value = '+970';
            if (phoneEl)  phoneEl.value  = num.replace('+970', '').replace(/^0/, '');
        }

        // Show avatar if exists
        if (s.profileImageUrl && avatarEl) {
            avatarEl.innerHTML = `<img src="${s.profileImageUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
            if (xBtn) xBtn.style.display = 'flex';
        }
    } catch(e) {
        showToast('❌ تعذر تحميل بياناتك');
        goBack();
    }
}

function previewEditAvatar(input) {
    const file = input.files[0];
    if (!file) return;
    _editAvatarFile = file;
    _editAvatarRemoved = false;
    const url = URL.createObjectURL(file);
    const av = document.getElementById('editAvatarPreview');
    if (av) av.innerHTML = `<img src="${url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
    const xBtn = document.getElementById('removeEditAvatarBtn');
    if (xBtn) xBtn.style.display = 'flex';
}

function removeEditSellerAvatar() {
    _editAvatarFile = null;
    _editAvatarRemoved = true;
    const av = document.getElementById('editAvatarPreview');
    if (av) av.innerHTML = '👤';
    const input = document.getElementById('editSellerAvatar');
    if (input) input.value = '';
    const xBtn = document.getElementById('removeEditAvatarBtn');
    if (xBtn) xBtn.style.display = 'none';
}

async function handleUpdateSellerProfile(e) {
    e.preventDefault();
    const btn   = e.target.querySelector('button[type=submit]');
    const errEl = document.getElementById('editSellerError');
    if (errEl) errEl.classList.add('hidden');
    btn.disabled = true; btn.textContent = '⏳ جارٍ الحفظ...';

    try {
        let profileImageUrl = undefined; // undefined = keep existing

        // If user removed avatar
        if (_editAvatarRemoved) profileImageUrl = null;

        // If user picked a new avatar — upload it
        if (_editAvatarFile) {
            btn.textContent = '📤 جارٍ رفع الصورة...';
            profileImageUrl = await uploadImageFile(_editAvatarFile);
        }

        const prefix   = document.getElementById('editPhonePrefix')?.value || '+970';
        const phoneNum = document.getElementById('editSellerPhone').value.trim().replace(/^0+/, '');
        const fullPhone = prefix + phoneNum;

        const body = {
            fullName:      document.getElementById('editSellerName').value.trim(),
            contactNumber: fullPhone,
        };
        if (profileImageUrl !== undefined) body.profileImageUrl = profileImageUrl;

        const updated = await apiCall('PUT', '/sellers/me', body, true);

        // Update state
        state.user.hasSellerProfile = true;
        state.user.sellerId = updated.id;
        saveAuth(state.user, state.token);

        showToast('✅ تم تحديث ملف البائع بنجاح!');
        showPage('profile');
    } catch(err) {
        const msg = err.message || 'خطأ في التحديث';
        if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); }
    } finally {
        btn.disabled = false; btn.textContent = 'حفظ التعديلات';
    }
}

async function loadProfilePage() {
    if (!state.user) { showPage('login'); return; }
    const container = document.getElementById('profileContent');
    const u = state.user;

    let sellerSection = '';
    if (u.hasSellerProfile) {
        try {
            const s = await apiCall('GET', '/sellers/me', null, true);
            const avatarHtml = s.profileImageUrl
                ? `<img src="${s.profileImageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
                : `<span style="font-size:1.5rem;font-weight:900;color:white">${s.fullName?.[0]||'B'}</span>`;
            sellerSection = `
            <div class="product-card" style="margin-bottom:1rem;padding:1.5rem">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:.75rem">
                    <h3 style="margin:0">🏪 ملف البائع</h3>
                    <button class="btn btn-ghost" style="font-size:.85rem" onclick="showPage('edit-seller-profile')">✏️ تعديل الملف</button>
                </div>
                <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
                    <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden">
                        ${avatarHtml}
                    </div>
                    <div style="flex:1">
                        <div style="font-weight:700;font-size:1.1rem">${s.fullName}</div>
                        <div style="color:#94a3b8;font-size:.875rem">📞 ${s.contactNumber}</div>
                        <div style="margin-top:.25rem">${renderStars(s.averageRating||0)} ${(s.averageRating||0).toFixed(1)} (${s.totalRatings||0} تقييم)</div>
                    </div>
                    <div>
                        <button class="btn btn-ghost btn-sm" onclick="showPage('my-products')">📦 منتجاتي (${s.totalProducts||0})</button>
                    </div>
                </div>
            </div>`;
        } catch(e) {}
    }

    container.innerHTML = `
    <div class="product-card" style="margin-bottom:1rem;padding:1.5rem">
        <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem">
            <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#7c3aed);display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:900;color:white;flex-shrink:0">
                ${u.username?.[0]?.toUpperCase()||'م'}
            </div>
            <div>
                <div style="font-size:1.25rem;font-weight:800">${u.username}</div>
                <div style="color:#94a3b8;font-size:.875rem">${u.email}</div>
            </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;text-align:center;background:#f8fafc;border-radius:10px;padding:1rem">
            <div><div style="font-size:1.75rem;font-weight:900;color:#2563eb">${getFavoriteProducts().length}</div><div style="color:#94a3b8;font-size:.8rem">مفضلة</div></div>
            <div><div style="font-size:1.75rem;font-weight:900;color:#2563eb">${getFavoriteSellers().length}</div><div style="color:#94a3b8;font-size:.8rem">بائعون</div></div>
            <div><div style="font-size:1.75rem;font-weight:900;color:#2563eb">✓</div><div style="color:#94a3b8;font-size:.8rem">مفعّل</div></div>
        </div>
    </div>
    ${sellerSection}
    <div class="product-card" style="padding:1.5rem">
        <h3 style="margin:0 0 1rem">إجراءات سريعة</h3>
        <div style="display:flex;gap:.75rem;flex-wrap:wrap">
            ${u.hasSellerProfile
                ? `<button class="btn btn-primary" onclick="showPage('add-product')">➕ إضافة منتج</button>
                   <button class="btn btn-ghost" onclick="showPage('my-products')">📦 منتجاتي</button>`
                : `<button class="btn btn-primary" onclick="showPage('create-seller-profile')">🏪 إنشاء ملف البائع</button>`}
            <button class="btn btn-ghost" onclick="showPage('favorites')">❤️ المفضلة</button>
            <button class="btn btn-ghost" style="color:#ef4444;border-color:#fecaca" onclick="confirmDeleteAccount()">🗑️ حذف الحساب</button>
        </div>
    </div>`;
}

async function confirmDeleteAccount() {
    if (!confirm('هل أنت متأكد من حذف حسابك نهائياً؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
        await apiCall('DELETE', '/auth/account', null, true);
        clearAuth(); updateNavUI();
        showToast('✅ تم حذف الحساب');
        showPage('home');
    } catch(e) { showToast('❌ ' + e.message); }
}

// ===== RATING MODAL — يُحفظ في DB =====
function openRatingModal(sellerId, sellerName) {
    if (!state.user) { showPage('login'); return; }
    state.ratingTargetId = sellerId;
    state.selectedRating = 0;
    document.getElementById('ratingSellerName').textContent = 'تقييم: ' + sellerName;
    // Reset stars
    document.querySelectorAll('#starsInput span').forEach(s => {
        s.classList.remove('star-filled');
        s.classList.add('star-empty');
    });
    document.getElementById('ratingModal')?.classList.remove('hidden');
    setTimeout(_setupStarHover, 10);
}

function setRating(stars) {
    state.selectedRating = stars;
    document.querySelectorAll('#starsInput span').forEach((s, i) => {
        s.classList.toggle('star-filled', i < stars);
        s.classList.toggle('star-empty', i >= stars);
    });
}

function _setupStarHover() {
    const spans = Array.from(document.querySelectorAll('#starsInput span'));
    spans.forEach((span, idx) => {
        span.onmouseenter = () => spans.forEach((s, i) => {
            s.style.color = i <= idx ? '#f59e0b' : '#d1d5db';
        });
        span.onmouseleave = () => spans.forEach((s, i) => {
            s.style.color = '';  // revert to class color
        });
    });
}

async function submitRating() {
    if (state.selectedRating === 0) { showToast('⚠️ اختر عدد النجوم أولاً'); return; }
    try {
        await apiCall('POST', `/sellers/${state.ratingTargetId}/rate`,
                      { stars: state.selectedRating }, true);
        closeModal('ratingModal');
        showToast(`✅ تم إرسال تقييم ${state.selectedRating} نجوم — شكراً!`);
        // Refresh seller profile if on that page
        if (state.currentSellerId === state.ratingTargetId) {
            showSellerProfile(state.ratingTargetId);
        }
    } catch(e) {
        showToast('❌ ' + (e.message||'خطأ في إرسال التقييم'));
    }
}

function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
}

// ===== SHARE =====
function shareProduct(productId) {
    const url = window.location.origin + '/#product-' + productId;
    if (navigator.share) {
        navigator.share({ title: 'Locaydo', url });
    } else {
        navigator.clipboard?.writeText(url).then(() => showToast('📋 تم نسخ رابط المنتج'));
    }
}

// ===== IMAGE PREVIEW WITH X BUTTON =====
function previewImages(input) {
    // أضف الملفات الجديدة للمصفوفة العالمية
    Array.from(input.files).forEach(function(f) { selectedFiles.push(f); });
    input.value = ''; // اسمح بإعادة اختيار نفس الملف
    renderImagePreview();
}

function removeSelectedImage(index) {
    selectedFiles.splice(index, 1);
    renderImagePreview();
}

function triggerImageInput() {
    document.getElementById('prodImages').click();
}

function renderImagePreview() {
    var preview = document.getElementById('imagePreview');
    if (!preview) return;
    if (!selectedFiles.length) {
        preview.innerHTML =
            '<div class="upload-placeholder">' +
            '<span>📷</span>' +
            '<p>انقر هنا لاختيار الصور<br><small>يمكن اختيار أكثر من صورة</small></p>' +
            '</div>';
        return;
    }
    var parts = [];
    for (var i = 0; i < selectedFiles.length; i++) {
        var objUrl = URL.createObjectURL(selectedFiles[i]);
        var name = selectedFiles[i].name;
        parts.push(
            '<div onclick="event.stopPropagation()" style="position:relative;border-radius:8px;overflow:hidden;' +
            'border:2px solid #2563eb;background:#f1f5f9;width:90px;height:90px;flex-shrink:0">' +
            '<img src="' + objUrl + '" style="width:100%;height:100%;object-fit:cover">' +
            '<button type="button" onclick="event.stopPropagation();removeSelectedImage(' + i + ')"' +
            ' style="position:absolute;top:2px;right:2px;background:rgba(220,38,38,.95);color:white;' +
            'border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:11px;' +
            'font-weight:bold;display:flex;align-items:center;justify-content:center;padding:0;' +
            'line-height:1;z-index:10">&#x2715;</button>' +
            '<div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.65);' +
            'color:white;font-size:.6rem;padding:.1rem .2rem;text-align:center;' +
            'white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + name + '</div></div>'
        );
    }
    parts.push(
        '<div onclick="event.stopPropagation();triggerImageInput()"' +
        ' style="border:2px dashed #94a3b8;border-radius:8px;width:90px;height:90px;' +
        'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        'cursor:pointer;flex-shrink:0;color:#94a3b8">' +
        '<span style="font-size:1.8rem;line-height:1">+</span>' +
        '<p style="font-size:.7rem;margin:.2rem 0 0">اضافة</p></div>'
    );
    preview.innerHTML = parts.join('');
}


function previewAvatar(input) {
    const file = input.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const av = document.getElementById('avatarPreview');
    if (av) av.innerHTML = `<img src="${url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
    // Show X button
    const xBtn = document.getElementById('removeAvatarBtn');
    if (xBtn) xBtn.style.display = 'flex';
}

function removeSellerAvatar() {
    // Clear preview → back to default icon
    const av = document.getElementById('avatarPreview');
    if (av) av.innerHTML = '👤';
    // Clear file input
    const input = document.getElementById('sellerAvatar');
    if (input) input.value = '';
    // Hide X button
    const xBtn = document.getElementById('removeAvatarBtn');
    if (xBtn) xBtn.style.display = 'none';
}

// ===== HELPERS =====
function renderStars(rating) {
    const r = rating || 0;
    const full = Math.floor(r);
    let s = '';
    for (let i=0;i<full;i++) s += '<span style="color:#f59e0b">★</span>';
    for (let i=full;i<5;i++) s += '<span style="color:#d1d5db">★</span>';
    return s;
}

function showToast(msg) {
    const toast = document.getElementById('successToast');
    const msgEl = document.getElementById('toastMsg');
    if (!toast||!msgEl) return;
    msgEl.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// Close dropdowns on outside click
document.addEventListener('click', e => {
    if (!e.target.closest('.user-avatar') && !e.target.closest('.user-dropdown'))
        document.getElementById('userDropdown')?.classList.remove('open');
    if (!e.target.closest('.nav-toggle') && !e.target.closest('#navLinks'))
        if (window.innerWidth < 768) document.getElementById('navLinks')?.classList.remove('open');
});
