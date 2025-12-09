import { AttendanceRecord } from '../types';

const BASE_URL = 'http://127.0.0.1:8000/api';
const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

// --- 1. KIRIM ABSENSI (User) ---
export const submitAttendance = async (imageBlob: Blob): Promise<{ success: boolean; message: string; data?: any }> => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');

  try {
    const response = await fetch(`${BASE_URL}/absen`, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Gagal melakukan absensi.');
    }

    return { 
      success: true, 
      message: result.message, 
      data: {
        name: result.data.full_name,
        photoUrl: result.data.image_path ? `${STORAGE_URL}${result.data.image_path}` : null
      }
    };

  } catch (error: any) {
    console.error("Real API Error:", error);
    return { success: false, message: error.message || 'Terjadi kesalahan sistem.' };
  }
};

// --- 2. AMBIL RIWAYAT (Admin) ---
export const fetchHistory = async (): Promise<AttendanceRecord[]> => {
  try {
    const response = await fetch(`${BASE_URL}/history`);
    
    if (!response.ok) throw new Error("Gagal mengambil data dari server.");
    
    const json = await response.json();
    
    // Mapping Data Real dari Laravel
    return json.data.map((item: any) => ({
        id: item.id,
        name: item.full_name,
        timestamp: item.created_at,
        status: item.status,
        score: item.similarity !== undefined ? Math.round((1 - parseFloat(item.similarity)) * 100) : 0,
        photoUrl: item.image_path ? `${STORAGE_URL}${item.image_path}` : null
    }));

  } catch (error) {
    console.error("Fetch History Error:", error);
    throw error; // Lempar error agar UI tahu bahwa data gagal dimuat
  }
};

// --- 3. TAMBAH KARYAWAN BARU (Admin) ---
export const addEmployee = async (name: string, email: string, faceImage: File): Promise<{ success: boolean; message: string }> => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);
  formData.append('photo', faceImage); 

  try {
    const response = await fetch(`${BASE_URL}/employees`, { 
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Gagal menambahkan karyawan.');
    }

    return { success: true, message: 'Karyawan berhasil disimpan & didaftarkan ke AI.' };

  } catch (error: any) {
    console.error("Add Employee Error:", error);
    return { success: false, message: error.message || 'Gagal menghubungi server.' };
  }
};

// --- 4. DOWNLOAD CSV ---
export const downloadAttendanceReport = async (month: number, year: number): Promise<Blob> => {
  const response = await fetch(`${BASE_URL}/export-csv?month=${month}&year=${year}`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Gagal mengunduh laporan.');
  }

  return await response.blob();
};

// --- 5. GET ALL EMPLOYEES (Admin) ---
export const fetchEmployees = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${BASE_URL}/employees`);
    
    if (!response.ok) throw new Error("Gagal mengambil data karyawan.");
    
    const json = await response.json();
    return json.data || [];
  } catch (error) {
    console.error("Fetch Employees Error:", error);
    throw error;
  }
};

// --- 6. GET SINGLE EMPLOYEE (Admin) ---
export const fetchEmployee = async (id: number): Promise<any> => {
  try {
    const response = await fetch(`${BASE_URL}/employees/${id}`);
    
    if (!response.ok) throw new Error("Gagal mengambil data karyawan.");
    
    const json = await response.json();
    return json.data;
  } catch (error) {
    console.error("Fetch Employee Error:", error);
    throw error;
  }
};

// --- 7. UPDATE EMPLOYEE (Admin) ---
export const updateEmployee = async (id: number, name: string, email: string, faceImage?: File): Promise<{ success: boolean; message: string }> => {
  const formData = new FormData();
  formData.append('_method', 'PUT');
  formData.append('name', name);
  formData.append('email', email);
  if (faceImage) {
    formData.append('photo', faceImage);
  }

  try {
    const response = await fetch(`${BASE_URL}/employees/${id}`, { 
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Gagal memperbarui karyawan.');
    }

    return { success: true, message: 'Karyawan berhasil diperbarui.' };

  } catch (error: any) {
    console.error("Update Employee Error:", error);
    return { success: false, message: error.message || 'Gagal menghubungi server.' };
  }
};

// --- 8. DELETE EMPLOYEE (Admin) ---
export const deleteEmployee = async (id: number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${BASE_URL}/employees/${id}`, { 
      method: 'DELETE',
      headers: { 'Accept': 'application/json' }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Gagal menghapus karyawan.');
    }

    return { success: true, message: 'Karyawan berhasil dihapus.' };

  } catch (error: any) {
    console.error("Delete Employee Error:", error);
    return { success: false, message: error.message || 'Gagal menghubungi server.' };
  }
};