const db = require('../config/db');

const createOrder = async (req, res) => {
    // Tangkap data dari Flutter (termasuk jumlah_beli buat ngurangin stok)
    const { variasi_id, jumlah_beli, metode_pembayaran, total_harga, email_tujuan, no_hp_tujuan, user_id } = req.body;

    // Pakai connection buat Transaction biar aman
    const connection = await db.getConnection(); 

    try {
        await connection.beginTransaction();

        // 1. Cek produk di tabel variasi_produk
        const [variasi] = await connection.query("SELECT * FROM variasi_produk WHERE id = ?", [variasi_id]);

        if (variasi.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: "Variasi produk tidak ditemukan!" });
        }

        const dataVariasi = variasi[0];
        const qty = jumlah_beli || 1; // Default beli 1 kalau kosong

        // 2. Cek apakah stoknya cukup
        if (dataVariasi.stok < qty) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: `Waduh, stok ${dataVariasi.nama_variasi} sisa ${dataVariasi.stok}, gak cukup ngab!`
            });
        }

        // 3. CATAT KE TABEL TRANSAKSI (Pas dengan db_zackana_store.sql)
        // Note: status di DB lu itu ENUM('pending', 'lunas', 'batal'), jadi kita isi 'pending'
        await connection.query(
            `INSERT INTO transaksi 
            (user_id, variasi_id, metode_pembayaran, total_harga, status, no_hp_tujuan, email_tujuan, created_at, updated_at) 
            VALUES (?, ?, ?, ?, 'pending', ?, ?, NOW(), NOW())`,
            [
                user_id || null, 
                variasi_id, 
                metode_pembayaran, 
                total_harga, 
                no_hp_tujuan, 
                email_tujuan
            ]
        );

        // 4. POTONG STOK DI TABEL VARIASI_PRODUK
        await connection.query("UPDATE variasi_produk SET stok = stok - ? WHERE id = ?", [qty, variasi_id]);

        // Simpan permanen ke database
        await connection.commit(); 

        res.status(200).json({
            success: true,
            message: `Pembelian paket ${dataVariasi.nama_variasi} berhasil!`
        });

    } catch (error) {
        await connection.rollback(); 
        console.error("Order Error:", error);
        res.status(500).json({ success: false, message: "Terjadi kesalahan saat memproses pembelian" });
    } finally {
        connection.release();
    }
};

// Fungsi buat ambil riwayat
const getRiwayatTransaksi = async (req, res) => {
    const { user_id } = req.params;

    try {
        const [rows] = await db.query(`
            SELECT 
                t.id AS no_invoice,
                DATE_FORMAT(t.created_at, '%d-%m-%Y %H:%i') AS tanggal,
                p.nama_produk,
                v.nama_variasi AS variasi,
                t.metode_pembayaran AS metode_bayar,
                t.total_harga,
                t.status
            FROM transaksi t
            JOIN variasi_produk v ON t.variasi_id = v.id
            JOIN produk p ON v.produk_id = p.id
            WHERE t.user_id = ?
            ORDER BY t.created_at DESC
        `, [user_id]);

        res.status(200).json(rows);
    } catch (error) {
        console.error("Error Get Riwayat:", error);
        res.status(500).json({ message: "Gagal mengambil riwayat transaksi" });
    }
};

module.exports = {
    createOrder,
    getRiwayatTransaksi
};