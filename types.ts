export interface AttendanceRecord {
  id: number;
  name: string;
  timestamp: string;
  status: 'Masuk' | 'Pulang' | 'Terlambat';
  score: number; // Confidence score 0-100
  photoUrl: string; // URL or Base64
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  photoUrl?: string;
  created_at?: string;
}

export interface ApiError {
  message: string;
  status: number;
}

export interface UserRole {
  id: string;
  label: string;
  path: string;
}
