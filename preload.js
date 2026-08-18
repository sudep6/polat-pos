const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');

// Require backend services directly in preload (trusted) and expose limited API to renderer
const productsService = require('./src/backend/services/productsService');
const salesService = require('./src/backend/services/salesService');

contextBridge.exposeInMainWorld('api', {
  readView: (pageName) => {
    try {
      const filePath = path.join(__dirname, 'src', 'views', `${pageName}.html`);
      return fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      console.error('readView error', e);
      return '';
    }
  },
  products: {
    getAll: async () => productsService.getAllProducts(),
    add: async (name, price) => productsService.addProduct(name, price),
    update: async (id, name, price) => productsService.updateProduct(id, name, price),
    delete: async (id) => productsService.deleteProduct(id)
  },
  sales: {
    createSaleFromCart: async (cart) => salesService.createSaleFromCart(cart),
    generateInvoicePdf: (invoiceNo, grandTotal, cart) => salesService.generateInvoicePdf(invoiceNo, grandTotal, cart)
  }
});
