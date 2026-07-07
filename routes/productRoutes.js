const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// URL: http://localhost:3000/api/products
router.get('/', productController.getAllProducts);

// 👇 TULIS INI COK! Route baru buat ngambil variasi berdasarkan id produk
// URL nanti bakal jadi: http://localhost:3000/api/products/variasi/:produk_id
router.get('/variasi/:produk_id', productController.getVariasiByProduk);

module.exports = router;