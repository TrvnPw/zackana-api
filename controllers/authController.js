const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 🔐 FUNGSI BUAT DAFTAR AKUN (REGISTER)
exports.register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const [existingUser] = await db.query('SELECT * FROM user WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Email udah terdaftar ngab!' });
        }

        // Enkripsi password oleh Node.js
        const hashedPassword = await bcrypt.hash(password, 10);

        // 🕒 KODINGAN TAMBAHAN TIMESTAMP: Menambahkan created_at dan updated_at pake NOW()
        await db.query(
            'INSERT INTO user (nama, email, password, status, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())', 
            [name, email, hashedPassword, 1, '2']
        );

        res.status(201).json({ message: 'Akun berhasil dibuat sebagai Member!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error cuy', error: error.message });
    }
};

// 🔑 FUNGSI BUAT LOGIN
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await db.query('SELECT * FROM user WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Email atau password salah!' });
        }

        const user = users[0];

        // 🛡️ BARIKADE SAKTI: Blokir role '0' (Admin) DAN role '1' (Super Admin)
        if (user.role === '0' || user.role == 0 || user.role === '1' || user.role == 1) {
            return res.status(403).json({ 
                message: 'Akses ditolak! Akun Admin/Super Admin tidak boleh login di aplikasi ini.' 
            });
        }

        // Cek status keaktifan akun (1 = aktif, 0 = nonaktif)
        if (user.status === 0 || user.status === '0') {
            return res.status(403).json({ message: 'Akun lu dinonaktifkan ngab!' });
        }

        // ⚙️ FIX SAKTI UNTUK AKUN LAMA LARAVEL: Ganti awalan $2y$ jadi $2a$ biar Node.js paham
        const validPassword = user.password.replace(/^\$2y/, "$2a");

        // Cocokin password
        const isMatch = await bcrypt.compare(password, validPassword);
        if (!isMatch) {
            return res.status(401).json({ message: 'Email atau password salah!' });
        }

        // Bikin token sakti
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role }, 
            process.env.JWT_SECRET || 'rahasia_zackana', 
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: 'Login sukses!',
            token: token,
            id: user.id,
            name: user.nama,
            email: user.email,
            role: user.role,
            foto: user.foto
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error cuy', error: error.message });
    }
};

// 📝 FUNGSI BUAT NGAMBIL PROFIL
exports.getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const [user] = await db.query('SELECT id, nama, email, no_hp, foto FROM user WHERE id = ?', [id]);
        if (user.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
        res.status(200).json(user[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error server', error: error.message });
    }
};

// 📝 FUNGSI BUAT UPDATE PROFIL + UPLOAD FOTO
exports.updateProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, no_hp } = req.body;
        let fotoUrl = null;

        if (req.file) {
            fotoUrl = `/uploads/${req.file.filename}`;
        }

        // 🕒 KODINGAN TAMBAHAN TIMESTAMP: Otomatis perbarui updated_at saat user ganti profil
        if (fotoUrl) {
            await db.query(
                'UPDATE user SET nama = ?, no_hp = ?, foto = ?, updated_at = NOW() WHERE id = ?', 
                [nama, no_hp, fotoUrl, id]
            );
        } else {
            await db.query(
                'UPDATE user SET nama = ?, no_hp = ?, updated_at = NOW() WHERE id = ?', 
                [nama, no_hp, id]
            );
        }

        res.status(200).json({ success: true, message: 'Profil berhasil diupdate!', foto: fotoUrl });
    } catch (error) {
        res.status(500).json({ message: 'Error update profil', error: error.message });
    }
};