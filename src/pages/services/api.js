import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

// --- FUNGSI 1: AMBIL RIWAYAT (Untuk Admin) ---
export const fetchHistory = async () => {
  try {
    const response = await axios.get(`${API_URL}/history`);
    const rawData = response.data.data ? response.data.data : response.data;

    return rawData.map(item => ({
      id: item.id,
      name: item.full_name || 'Tanpa Nama',
      timestamp: item.created_at,
      status: item.status,
      score: item.similarity !== undefined ? Math.round((1 - parseFloat(item.similarity)) * 100) : 0,
      photoUrl: item.image_path ? `http://127.0.0.1:8000/storage/${item.image_path}` : null
    }));
  } catch (error) {
    console.error("Gagal ambil history:", error);
    return [];
  }
};

// --- FUNGSI 2: KIRIM ABSENSI (Untuk Scan Wajah) ---
// Ini fungsi baru yang dipanggil oleh halaman Scan
export const submitAttendance = async (imageBlob) => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');

  try {
    const response = await axios.post(`${API_URL}/absen`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json'
      }
    });

    // Jika sukses (200 OK)
    return {
      success: true,
      message: response.data.message,
      data: {
        name: response.data.data.full_name,
        photoUrl: response.data.data.image_path ? `http://127.0.0.1:8000/storage/${response.data.data.image_path}` : null
      }
    };

  } catch (error) {
    console.error("Gagal Absen:", error);
    
    // Ambil pesan error dari Laravel jika ada
    let errorMessage = 'Terjadi kesalahan sistem.';
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message;
    }

    return {
      success: false,
      message: errorMessage
    };
  }
};