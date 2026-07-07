const db = require('../config/db');

// 1. Ambil data profil berdasarkan ID
const getProfile = async (req, res) => {
    const { id } = req.params;
    try {
        // 🔥 FIX SAKTI: Kita select kolom 'hp' tapi dialiaskan jadi 'no_hp' 
        // Biar aplikasi Flutter lu tetep bisa baca tanpa harus diubah kodingannya!
        const [rows] = await db.query(
            'SELECT id, nama, email, hp AS no_hp, foto FROM user WHERE id = ?', 
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan ngab!' });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error pas ngambil profil', error: error.message });
    }
};

// 2. Update data profil + handle upload foto
const updateProfile = async (req, res) => {
    const { id } = req.params;
    // Flutter ngirim data dengan nama field 'no_hp'
    const { nama, no_hp } = req.body; 
    let fotoPath = null;

    if (req.file) {
        fotoPath = `/uploads/${req.file.filename}`;
    }

    try {
        if (fotoPath) {
            // 🔥 FIX: Ingat, nama kolom di database lu itu 'hp'
            await db.query(
                'UPDATE user SET nama = ?, hp = ?, foto = ? WHERE id = ?',
                [nama, no_hp, fotoPath, id]
            );
        } else {
            // 🔥 FIX: Ingat, nama kolom di database lu itu 'hp'
            await db.query(
                'UPDATE user SET nama = ?, hp = ? WHERE id = ?',
                [nama, no_hp, id]
            );
        }

        res.status(200).json({ success: true, message: 'Profil berhasil diupdate!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal update profil di server', error: error.message });
    }
};

module.exports = {
    getProfile,
    updateProfile
};