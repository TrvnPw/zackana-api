const express = require('express');
const router = express.Router();
// Hubungkan ke orderController 
const orderController = require('../controllers/orderController');

// 👇 JALAN BUAT BIKIN PESANAN BARU (Beli)
// URL: POST http://localhost:3000/api/checkout
router.post('/', orderController.createOrder);

// 🔥 TAMBAHIN INI: JALAN BUAT NGAMBIL RIWAYAT SESUAI ID USER 🔥
// URL: GET http://localhost:3000/api/checkout/:user_id
router.get('/:user_id', orderController.getRiwayatTransaksi);

module.exports = router;