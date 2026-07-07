const db = require('../config/db');

const getAllProducts = async (req, res) => {
    try {
        const query = `
            SELECT 
                p.id, 
                p.nama_produk, 
                p.detail, 
                p.foto, 
                k.nama_kategori AS kategori_nama, 
                MIN(v.harga_variasi) AS harga_mulai
            FROM produk p
            LEFT JOIN kategori k ON p.kategori_id = k.id
            LEFT JOIN variasi_produk v ON p.id = v.produk_id
            WHERE p.status = 1
            GROUP BY p.id;
        `;
        
        const [rows] = await db.query(query);
        res.status(200).json(rows);

    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Waduh, ada masalah pas ngambil data ke database" });
    }
};

// 👇 FUNGSI BARU: Buat ngambil variasi pas dropdown di Flutter diklik
const getVariasiByProduk = async (req, res) => {
    try {
        const { produk_id } = req.params;
        const [rows] = await db.query(
            'SELECT id, nama_variasi, harga_variasi, stok FROM variasi_produk WHERE produk_id = ?', 
            [produk_id]
        );
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal mengambil data variasi' });
    }
};

module.exports = {
    getAllProducts,
    getVariasiByProduk // PENTING: Jangan lupa di-export!
};