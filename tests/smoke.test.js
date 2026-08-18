const products = require('../src/backend/services/productsService');
const sales = require('../src/backend/services/salesService');
const fs = require('fs');

jest.setTimeout(20000);

test('smoke: add product, create sale, generate pdf', async () => {
  const name = 'TEST_PRODUCT_' + Date.now();
  const price = 1.23;

  const added = await products.addProduct(name, price);
  expect(added).toHaveProperty('id');

  const all = await products.getAllProducts();
  expect(Array.isArray(all)).toBe(true);

  const cart = [{
    name: added.name,
    qty: 1,
    discountRate: 0,
    vatRate: 18,
    finalUnitPrice: added.price,
    lineTotal: added.price,
    basePrice: added.price
  }];

  const sale = await sales.createSaleFromCart(cart);
  expect(sale).toHaveProperty('invoiceNo');

  const pdfPath = sale.invoiceNo + '.pdf';
  const exists = fs.existsSync(pdfPath);
  expect(exists).toBe(true);
  // cleanup pdf
  try { fs.unlinkSync(pdfPath); } catch(e){}
});
