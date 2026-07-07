const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');

// 💡 Jaga-jaga kalau lu pake multer buat upload foto, import di sini. 
// Kalau belum ada, kosongan dulu gapapa buat testing GET nya.
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // Sesuaikan lokasi folder static lu

// URL: GET http://localhost:3000/api/profile/:id
router.get('/:id', profileController.getProfile);

// URL: PUT http://localhost:3000/api/profile/:id
router.put('/:id', upload.single('foto'), profileController.updateProfile);

module.exports = router;