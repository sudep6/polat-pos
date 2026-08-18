const db = require('../db');
const logger = require('../../utils/logger');

function getAllProducts() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM Products ORDER BY name ASC', [], (err, rows) => {
            if (err) {
                logger.error('getAllProducts error', err);
                return reject(err);
            }
            resolve(rows);
        });
    });
}

function addProduct(name, price) {
    return new Promise((resolve, reject) => {
        db.run('INSERT INTO Products (name, price) VALUES (?, ?)', [name, price], function(err) {
            if (err) {
                logger.error('addProduct error', err);
                return reject(err);
            }
            logger.info('Product added', { id: this.lastID, name, price });
            resolve({ id: this.lastID, name, price });
        });
    });
}

function updateProduct(id, name, price) {
    return new Promise((resolve, reject) => {
        db.run('UPDATE Products SET name = ?, price = ? WHERE id = ?', [name, price, id], function(err) {
            if (err) {
                logger.error('updateProduct error', err);
                return reject(err);
            }
            logger.info('Product updated', { id, name, price });
            resolve({ id, name, price });
        });
    });
}

function deleteProduct(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM Products WHERE id = ?', [id], function(err) {
            if (err) {
                logger.error('deleteProduct error', err);
                return reject(err);
            }
            logger.info('Product deleted', { id });
            resolve({ id });
        });
    });
}

module.exports = {
    getAllProducts,
    addProduct,
    updateProduct,
    deleteProduct
};
