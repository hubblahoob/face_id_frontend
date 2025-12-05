export interface AttendanceRecord {
  id: number;
  name: string;
  timestamp: string;
  status: string;
  score: number;
  photoUrl: string | null;
}