// File: index.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// 1. Pasang CORS
app.use(cors());

// 2. WAJIB ADA INI DI ATAS ROUTES (Ini pembaca JSON-nya)
app.use(express.json()); 

// 🔥 3. STATIC FOLDER: Biar foto profil bisa diakses Flutter lewat URL internet
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 4. Import semua routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const profileRoutes = require('./routes/profileRoutes');
const authRoutes = require('./routes/authRoutes'); 

// 5. Daftarin semua routes ke Express
app.use('/api/products', productRoutes);
app.use('/api/checkout', orderRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api', authRoutes); 

// 🚀 6. JALANKAN SERVER (Wajib di taruh paling bawah ya cik!)
app.listen(port, () => {
    console.log(`🚀 Server API Zackana Store jalan di http://localhost:${port}`);
});