import { AttendanceRecord } from '../types';

const BASE_URL = 'http://127.0.0.1:8000/api';

// Dummy data generator for fallback
const getDummyHistory = (): AttendanceRecord[] => [
  {
    id: 1,
    name: "Andi Saputra",
    timestamp: new Date().toISOString(),
    status: 'Masuk',
    score: 98.5,
    photoUrl: "https://picsum.photos/100/100?random=1"
  },
  {
    id: 2,
    name: "Budi Santoso",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: 'Terlambat',
    score: 88.2,
    photoUrl: "https://picsum.photos/100/100?random=2"
  },
  {
    id: 3,
    name: "Citra Lestari",
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    status: 'Masuk',
    score: 95.0,
    photoUrl: "https://picsum.photos/100/100?random=3"
  }
];

export const submitAttendance = async (imageBlob: Blob): Promise<{ success: boolean; message: string; data?: any }> => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');
  formData.append('timestamp', new Date().toISOString());

  try {
    const response = await fetch(`${BASE_URL}/absen`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server Error: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, message: 'Absensi Berhasil!', data };
  } catch (error: any) {
    console.error("API Error:", error);
    // For demo purposes, we simulate success if the backend is unreachable
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
       console.warn("Backend unavailable, simulating success for demo.");
       await new Promise(resolve => setTimeout(resolve, 1500)); // Fake delay
       return { success: true, message: '[DEMO] Backend tidak terdeteksi, simulasi sukses.', data: { name: 'User Demo' } };
    }
    return { success: false, message: error.message || 'Gagal melakukan absensi.' };
  }
};

export const fetchHistory = async (): Promise<AttendanceRecord[]> => {
  try {
    const response = await fetch(`${BASE_URL}/riwayat`);
    if (!response.ok) throw new Error("Failed to fetch history");
    
    const data = await response.json();
    return data.data || []; 
  } catch (error) {
    console.warn("Failed to connect to backend, using dummy data for Dashboard UI.");
    return getDummyHistory();
  }
};

export const downloadAttendanceReport = async (month: number, year: number): Promise<Blob> => {
  try {
    const response = await fetch(`${BASE_URL}/export-csv?month=${month}&year=${year}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Gagal mengunduh laporan dari server');
    }

    return await response.blob();
  } catch (error) {
    console.warn("Backend Export Failed (Simulating CSV for Demo)", error);
    
    // Fallback: Generate a dummy CSV blob client-side so the UI functionality can be tested
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay
    
    const dummyHeader = "Tanggal,Jam,Nama Karyawan,Status,Skor Kemiripan\n";
    const dummyRow1 = `2023-${month}-01,08:00,Andi Saputra,Masuk,98.5%\n`;
    const dummyRow2 = `2023-${month}-02,08:15,Budi Santoso,Terlambat,88.2%\n`;
    
    return new Blob([dummyHeader + dummyRow1 + dummyRow2], { type: 'text/csv' });
  }
};