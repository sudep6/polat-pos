// Use the safe API exposed by preload: window.api.products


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

function renderProducts(rows) {
    const container = document.getElementById('product-list');
    if (!container) return;

    container.innerHTML = '';

    if (!rows || rows.length === 0) {
        container.innerHTML = '<div class="text-center py-8 text-gray-400">Henüz ürün eklenmemiş.</div>';
        return;
    }

    rows.forEach(row => {
        const safeName = (row.name || '').replace(/'/g, "\\'");
        const displayName = (window.escapeHtml ? window.escapeHtml(row.name) : row.name);

        container.innerHTML += `
            <div class="flex justify-between items-center p-4 border border-gray-100 rounded-xl hover:border-green-300 bg-white transition-all shadow-sm">
                <div class="w-2/3 overflow-hidden">
                    <h4 class="font-medium text-gray-700 truncate" title="${displayName}">${displayName}</h4>
                    <p class="text-green-600 font-semibold mt-1">${Number(row.price).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</p>
                </div>
                <div class="flex gap-2 flex-shrink-0">
                    <button onclick="editProduct(${row.id}, '${safeName}', ${row.price})" class="bg-gray-50 border border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 px-5 py-2 rounded-lg font-medium shadow-sm transition-colors">
                        Düzenle
                    </button>
                    <button onclick="openDeleteProductModal(${row.id}, '${safeName}', ${row.price})" class="bg-gray-50 border border-gray-200 text-gray-600 hover:bg-red-50 hover:border-red-500 hover:text-red-500 px-5 py-2 rounded-lg font-medium shadow-sm transition-colors">
                        Sil
                    </button>
                </div>
            </div>
        `;
    });
}

function loadProducts() {
    if (!window.api || !window.api.products) return;
    window.api.products.getAll()
        .then(rows => renderProducts(rows))
        .catch(err => console.error(err));
}

function editProduct(id, name, price) {
    document.getElementById('edit-product-id').value = id;
    document.getElementById('edit-product-name').value = name;
    document.getElementById('edit-product-price').value = price;
    document.getElementById('modal-edit').classList.remove('hidden');
}

function closeEditModal() {
    document.getElementById('modal-edit').classList.add('hidden');
}

function saveEditProduct() {
    const id = document.getElementById('edit-product-id').value;
    const name = document.getElementById('edit-product-name').value.trim();
    const price = parseFloat(document.getElementById('edit-product-price').value);

    if (!name || isNaN(price) || price <= 0) {
        showActionToast('Geçerli bir isim ve fiyat girin.', 'red');
        return;
    }

    updateProduct(id, name, price)
        .then(() => {
            closeEditModal();
            loadProducts();
            showActionToast('Ürün başarıyla güncellendi.', 'blue');
        })
        .catch(err => console.error(err));
}

function openDeleteProductModal(id, name, price) {
    document.getElementById('del-product-id').value = id;
    document.getElementById('del-product-name').innerText = name;
    document.getElementById('del-product-price').innerText = Number(price).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
    document.getElementById('modal-delete-product').classList.remove('hidden');
}

function closeDeleteProductModal() {
    document.getElementById('modal-delete-product').classList.add('hidden');
}

function confirmDeleteProduct() {
    const id = document.getElementById('del-product-id').value;

    deleteProduct(id)
        .then(() => {
            closeDeleteProductModal();
            loadProducts();
            showActionToast('Ürün veritabanından silindi.', 'red');
        })
        .catch(err => console.error(err));
}

function init() {
    const addButton = document.getElementById('btn-add-product');
    if (!addButton) return;

    addButton.addEventListener('click', () => {
        const nameInput = document.getElementById('product-name');
        const priceInput = document.getElementById('product-price');
        const name = nameInput.value.trim();
        const price = parseFloat(priceInput.value);

        if (!name || isNaN(price) || price <= 0) {
            showActionToast('Lütfen geçerli ürün adı ve fiyat girin.', 'red');
            return;
        }

        window.api.products.add(name, price)
            .then(() => {
                nameInput.value = '';
                priceInput.value = '';
                loadProducts();
                showActionToast('Ürün başarıyla eklendi.', 'green');
            })
            .catch(err => console.error(err));
    });

    loadProducts();
}

if (typeof window !== 'undefined') {
    window.editProduct = editProduct;
    window.closeEditModal = closeEditModal;
    window.saveEditProduct = saveEditProduct;
    window.openDeleteProductModal = openDeleteProductModal;
    window.closeDeleteProductModal = closeDeleteProductModal;
    window.confirmDeleteProduct = confirmDeleteProduct;
    window.pageModules = window.pageModules || {};
    window.pageModules.urunler = { init };
}
