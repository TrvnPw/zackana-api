const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const multer = require('multer');
const path = require('path');

// 🔥 SETTING MESIN UPLOAD FOTO (MULTER)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/') // Pastiin folder 'uploads' udah lu bikin cuy
    },
    filename: function (req, file, cb) {
        // Namain file fotonya pake waktu biar gak bentrok
        cb(null, 'profil_' + Date.now() + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

// URL Lama lu
router.post('/register', authController.register);
router.post('/login', authController.login);

// 🔥 URL BARU BUAT PROFIL
router.get('/profile/:id', authController.getProfile);
router.put('/profile/:id', upload.single('foto'), authController.updateProfile);

module.exports = router;