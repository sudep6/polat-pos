const { jsPDF } = require('jspdf');
const autoTableModule = require('jspdf-autotable');
const db = require('../db');
const logger = require('../../utils/logger');

const autoTable = autoTableModule.autoTable || autoTableModule.default || autoTableModule;

function createSaleFromCart(cart) {
    return new Promise((resolve, reject) => {
        if (!Array.isArray(cart) || cart.length === 0) {
            return reject(new Error('Sepet boş.')); 
        }

        const grandTotal = cart.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
        const invoiceNo = 'FAT-' + Date.now();

        db.serialize(() => {
            db.run('INSERT INTO Sales (invoice_no, total_amount) VALUES (?, ?)', [invoiceNo, grandTotal], function(err) {
                if (err) {
                    logger.error('createSaleFromCart insert sale error', err);
                    return reject(err);
                }

                const saleId = this.lastID;
                const stmt = db.prepare('INSERT INTO Sale_Items (sale_id, product_name, quantity, vat_rate, discount_rate, final_price) VALUES (?, ?, ?, ?, ?, ?)');

                cart.forEach(item => {
                    stmt.run([saleId, item.name, item.qty, item.vatRate, item.discountRate, item.finalUnitPrice], (e) => {
                        if (e) logger.error('sale_item insert error', e);
                    });
                });

                stmt.finalize(() => {
                    try {
                        generateInvoicePdf(invoiceNo, grandTotal, cart);
                    } catch (pdfErr) {
                        logger.error('generateInvoicePdf error', pdfErr);
                    }
                    logger.info('Sale created', { invoiceNo, grandTotal, saleId });
                    resolve({ invoiceNo, grandTotal, saleId });
                });
            });
        });
    });
}

function generateInvoicePdf(invoiceNo, grandTotal, cart) {
    const doc = new jsPDF();

    doc.setFontSize(22);
    doc.setTextColor(21, 128, 61);
    doc.text('POLAT MALZEMECILIK', 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text('Fatura No: ' + invoiceNo, 14, 30);
    doc.text('Tarih: ' + new Date().toLocaleDateString('tr-TR'), 14, 37);

    const tableBody = cart.map(item => [
        item.name.length > 30 ? item.name.substring(0, 30) + '...' : item.name,
        item.qty.toString(),
        '%' + item.discountRate,
        '%' + item.vatRate,
        Number(item.finalUnitPrice || 0).toFixed(2) + ' TL',
        Number(item.lineTotal || 0).toFixed(2) + ' TL'
    ]);

    autoTable(doc, {
        startY: 45,
        head: [['Urun Adi', 'Adet', 'Indirim', 'KDV', 'Birim Fiyat', 'Toplam']],
        body: tableBody,
        theme: 'striped',
        headStyles: { fillColor: [21, 128, 61] }
    });

    const finalY = doc.lastAutoTable?.finalY || 45;
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Genel Toplam: ' + Number(grandTotal).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL', 14, finalY + 15);

    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text('Bizi tercih ettiginiz icin tesekkur ederiz.', 14, finalY + 30);

    try {
        doc.save(invoiceNo + '.pdf');
        logger.info('PDF saved', invoiceNo + '.pdf');
    } catch (e) {
        logger.error('doc.save error', e);
        throw e;
    }
}

module.exports = {
    createSaleFromCart,
    generateInvoicePdf
};
