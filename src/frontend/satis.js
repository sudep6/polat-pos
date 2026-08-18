// Use the safe API exposed by preload: window.api.products and window.api.sales

let allProducts = [];

function loadPersistedCart() {
    try {
        const savedCart = JSON.parse(sessionStorage.getItem('polat-pos-cart') || '[]');
        window.shoppingCart = Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
        window.shoppingCart = [];
    }
}

function persistCart() {
    try {
        sessionStorage.setItem('polat-pos-cart', JSON.stringify(window.shoppingCart || []));
    } catch (error) {
        console.warn('Sepet kaydı için sessionStorage yazılamadı:', error);
    }
}

function renderPool(products) {
    const pool = document.getElementById('product-pool');
    if (!pool) return;

    pool.innerHTML = '';

    products.forEach(p => {
        const safeName = (p.name || '').replace(/'/g, "\\'");
        const displayName = (window.escapeHtml ? window.escapeHtml(p.name) : p.name);
        pool.innerHTML += `
            <div class="flex justify-between items-center p-4 border border-gray-100 rounded-xl hover:border-green-300 bg-white transition-all shadow-sm">
                <div class="w-2/3 overflow-hidden">
                    <h4 class="font-medium text-gray-700 truncate" title="${displayName}">${displayName}</h4>
                    <p class="text-green-600 font-semibold mt-1">${Number(p.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                </div>
                <button onclick="openCartModal(${p.id}, '${safeName}', ${p.price})" class="bg-gray-50 border border-gray-200 text-gray-600 hover:bg-green-50 hover:border-green-500 hover:text-green-600 px-5 py-2 rounded-lg font-medium shadow-sm flex-shrink-0 transition-colors">
                    Ekle
                </button>
            </div>
        `;
    });
}

function loadPool() {
    if (!window.api || !window.api.products) return;
    window.api.products.getAll()
        .then(rows => {
            allProducts = rows;
            renderPool(allProducts);
        })
        .catch(err => console.error(err));
}

function showActionToast(message, color = 'green') {
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="fixed top-6 right-6 bg-${color}-50 border border-${color}-200 text-${color}-800 px-6 py-4 rounded-xl shadow-2xl transition-all duration-500 transform translate-y-[-20px] opacity-0 z-[9999] flex items-center gap-3">
            <span class="bg-${color}-100 text-${color}-600 rounded-full w-6 h-6 flex items-center justify-center font-bold text-sm">✓</span>
            <span class="font-medium">${message}</span>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', toastHtml);
    const toastEl = document.getElementById(toastId);

    setTimeout(() => {
        toastEl.classList.remove('translate-y-[-20px]', 'opacity-0');
        toastEl.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    setTimeout(() => {
        toastEl.classList.remove('translate-y-0', 'opacity-100');
        toastEl.classList.add('translate-y-[-20px]', 'opacity-0');
        setTimeout(() => toastEl.remove(), 500);
    }, 3000);
}

function openCartModal(id, name, price, editIndex = -1) {
    document.getElementById('modal-product-id').value = id;
    document.getElementById('modal-product-name').innerText = name;
    document.getElementById('modal-base-price').value = price;
    document.getElementById('modal-edit-index').value = editIndex;

    if (editIndex > -1) {
        const item = window.shoppingCart[editIndex];
        document.getElementById('modal-qty').value = item.qty;
        document.getElementById('modal-discount').value = item.discountRate;
        document.getElementById('modal-vat').value = item.vatRate;
        document.getElementById('btn-modal-save').innerHTML = '⚙️ Değişiklikleri Kaydet';
    } else {
        document.getElementById('modal-qty').value = 1;
        document.getElementById('modal-discount').value = 0;
        document.getElementById('modal-vat').value = 18;
        document.getElementById('btn-modal-save').innerHTML = '🛒 Sepete Ekle';
    }

    calculateLive();
    document.getElementById('modal-cart').classList.remove('hidden');
}

function closeCartModal() {
    document.getElementById('modal-cart').classList.add('hidden');
}

function updateModalQty(change) {
    const input = document.getElementById('modal-qty');
    let val = parseInt(input.value) + change;
    if (val < 1) val = 1;
    input.value = val;
    calculateLive();
}

function calculateLive() {
    const basePrice = parseFloat(document.getElementById('modal-base-price').value);
    const qty = parseInt(document.getElementById('modal-qty').value);
    const discountRate = parseFloat(document.getElementById('modal-discount').value);
    const vatRate = parseFloat(document.getElementById('modal-vat').value);

    const discountAmount = basePrice * (discountRate / 100);
    const discountedBase = basePrice - discountAmount;
    const vatAmount = discountedBase * (vatRate / 100);
    const finalUnitPrice = discountedBase + vatAmount;
    const lineTotal = finalUnitPrice * qty;

    const pureVatPrice = basePrice + (basePrice * (vatRate / 100));
    document.getElementById('modal-kdv-dahil-fiyat').innerHTML = pureVatPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL <span class="text-gray-400 font-normal ml-1">ⓘ</span>';
    document.getElementById('modal-indirimli-fiyat').innerHTML = finalUnitPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL <span class="text-gray-400 font-normal ml-1">ⓘ</span>';

    document.getElementById('preview-base').innerText = basePrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';
    document.getElementById('preview-discount-label').innerText = `İndirim (%${discountRate})`;
    document.getElementById('preview-discount-val').innerText = `-${discountAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL`;
    document.getElementById('preview-vat-label').innerText = `KDV (%${vatRate})`;
    document.getElementById('preview-vat-val').innerText = `+${vatAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL`;
    document.getElementById('preview-final-unit').innerText = finalUnitPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';
    document.getElementById('preview-total-label').innerText = `Satır Toplamı (${finalUnitPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL x ${qty} Adet)`;
    document.getElementById('preview-total-val').innerText = lineTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';
}

function saveToCart() {
    const item = {
        id: document.getElementById('modal-product-id').value,
        name: document.getElementById('modal-product-name').innerText,
        basePrice: parseFloat(document.getElementById('modal-base-price').value),
        qty: parseInt(document.getElementById('modal-qty').value),
        discountRate: parseFloat(document.getElementById('modal-discount').value),
        vatRate: parseFloat(document.getElementById('modal-vat').value)
    };

    const discountAmount = item.basePrice * (item.discountRate / 100);
    const discountedBase = item.basePrice - discountAmount;
    const vatAmount = discountedBase * (item.vatRate / 100);

    item.finalUnitPrice = discountedBase + vatAmount;
    item.lineTotal = item.finalUnitPrice * item.qty;
    item.rawTotal = item.basePrice * item.qty;

    const editIndex = parseInt(document.getElementById('modal-edit-index').value);
    if (editIndex > -1) {
        window.shoppingCart[editIndex] = item;
        showActionToast('Ürün başarıyla güncellendi.', 'blue');
    } else {
        window.shoppingCart.push(item);
        showActionToast('Ürün sepete eklendi.', 'green');
    }

    closeCartModal();
    persistCart();
    updateCartUI();
}

function openDeleteConfirmModal(index) {
    const item = window.shoppingCart[index];
    document.getElementById('del-confirm-name').innerText = item.name;
    document.getElementById('del-confirm-price').innerText = Number(item.basePrice).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺';
    document.getElementById('del-confirm-discount').innerText = '%' + item.discountRate;
    document.getElementById('del-confirm-vat').innerText = '%' + item.vatRate;
    document.getElementById('del-confirm-final').innerText = Number(item.finalUnitPrice).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺';

    document.getElementById('del-confirm-index').value = index;
    document.getElementById('modal-delete-confirm').classList.remove('hidden');
}

function closeDeleteConfirmModal() {
    document.getElementById('modal-delete-confirm').classList.add('hidden');
}

function confirmDelete() {
    const index = parseInt(document.getElementById('del-confirm-index').value);
    window.shoppingCart.splice(index, 1);
    persistCart();
    updateCartUI();
    closeDeleteConfirmModal();
    showActionToast('Ürün sepetten silindi.', 'red');
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('btn-checkout');

    if (!container || !cartCount || !checkoutBtn) return;

    cartCount.innerText = window.shoppingCart.length;

    let grandTotal = 0;
    let grandRawTotal = 0;

    if (window.shoppingCart.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-400 mt-10">Sepetiniz şu an boş.</div>';
        checkoutBtn.disabled = true;
    } else {
        container.innerHTML = '';
        checkoutBtn.disabled = false;

        window.shoppingCart.forEach((item, index) => {
            grandTotal += Number(item.lineTotal || 0);
            grandRawTotal += Number(item.rawTotal || 0);

            const safeName = item.name.replace(/'/g, "\\'");

            container.innerHTML += `
                <div class="p-5 border border-gray-200 bg-white shadow-sm rounded-xl relative transition-all">
                    <div class="flex justify-between items-start mb-4">
                        <h4 class="font-medium text-gray-800 text-lg w-2/3 truncate" title="${item.name}">${item.name}</h4>
                        <div class="flex space-x-3">
                            <button onclick="openCartModal(${item.id}, '${safeName}', ${item.basePrice}, ${index})" class="text-gray-400 hover:text-blue-600 transition-colors" title="Detaylı Düzenle">⚙️</button>
                            <button onclick="openDeleteConfirmModal(${index})" class="text-gray-400 hover:text-red-500 transition-colors" title="Sil">🗑️</button>
                        </div>
                    </div>
                    <div class="flex justify-between items-end">
                        <div class="flex items-center bg-gray-50 border border-gray-200 rounded-lg overflow-hidden h-9">
                            <button onclick="quickUpdateQty(${index}, -1)" class="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-200 font-medium transition-colors">-</button>
                            <span class="w-10 text-center font-semibold text-gray-800 text-sm border-x border-gray-200 h-full flex items-center justify-center bg-white">${item.qty}</span>
                            <button onclick="quickUpdateQty(${index}, 1)" class="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-200 font-medium transition-colors">+</button>
                        </div>
                        <div class="text-right">
                            <div class="text-xs text-gray-400 mb-1 font-medium">KDV: %${item.vatRate} | İnd: %${item.discountRate}</div>
                            <div class="text-xl font-bold text-gray-800">${Number(item.lineTotal).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} <span class="text-sm font-normal text-green-600">₺</span></div>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    document.getElementById('cart-subtotal').innerText = Number(grandRawTotal).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' ₺';
    document.getElementById('cart-total').innerText = Number(grandTotal).toLocaleString('tr-TR', { minimumFractionDigits: 2 });
}

function quickUpdateQty(index, change) {
    let item = window.shoppingCart[index];
    item.qty += change;
    if (item.qty < 1) item.qty = 1;

    item.lineTotal = item.finalUnitPrice * item.qty;
    item.rawTotal = item.basePrice * item.qty;

    window.shoppingCart[index] = item;
    persistCart();
    updateCartUI();
}

function checkout() {
    if (window.shoppingCart.length === 0) return;
    if (!window.api || !window.api.sales) return;
    window.api.sales.createSaleFromCart(window.shoppingCart)
        .then(({ invoiceNo, grandTotal }) => {
            window.shoppingCart = [];
            persistCart();
            updateCartUI();
            showActionToast('Satış başarıyla tamamlandı!', 'green');
            console.log('Fatura oluşturuldu:', invoiceNo, grandTotal);
        })
        .catch(err => {
            console.error(err);
            showActionToast('Satış kaydedilemedi.', 'red');
        });
}

function init() {
    if (!window.shoppingCart) {
        loadPersistedCart();
    }

    loadPool();
    updateCartUI();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allProducts.filter(p => p.name.toLowerCase().includes(term));
            renderPool(filtered);
        });
    }
}

if (typeof window !== 'undefined') {
    window.openCartModal = openCartModal;
    window.closeCartModal = closeCartModal;
    window.updateModalQty = updateModalQty;
    window.calculateLive = calculateLive;
    window.saveToCart = saveToCart;
    window.openDeleteConfirmModal = openDeleteConfirmModal;
    window.closeDeleteConfirmModal = closeDeleteConfirmModal;
    window.confirmDelete = confirmDelete;
    window.quickUpdateQty = quickUpdateQty;
    window.checkout = checkout;
}

if (typeof window !== 'undefined') {
    window.pageModules = window.pageModules || {};
    window.pageModules.satis = { init };
}
