import axios from 'axios';

// Alamat Backend Laravel Anda
const API_URL = 'http://127.0.0.1:8000/api';

// Fungsi untuk mengambil data riwayat absen dari Laravel
export const fetchHistory = async () => {
  try {
    const response = await axios.get(`${API_URL}/history`);
    
    // Kita harus merapikan data dari Laravel agar cocok dengan tabel Next.js
    // Laravel format: { id, full_name, created_at, status, similarity, image_path }
    
    const dataRapi = response.data.data.map(item => ({
      id: item.id,
      name: item.full_name, // Di tabel Next.js pakai 'name', di Laravel 'full_name'
      timestamp: item.created_at,
      status: item.status,
      // Ubah angka desimal (0.1) jadi Persen (90%)
      // Rumus: Semakin kecil similarity, semakin tinggi skornya
      score: Math.round((1 - parseFloat(item.similarity)) * 100),
      // Gabungkan URL dasar storage dengan nama file gambar
      photoUrl: item.image_path ? `http://127.0.0.1:8000/storage/${item.image_path}` : null
    }));

    return dataRapi;

  } catch (error) {
    console.error("Gagal koneksi ke Laravel:", error);
    return []; // Kalau error, kembalikan tabel kosong
  }
};