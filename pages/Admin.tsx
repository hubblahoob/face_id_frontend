import React, { useEffect, useState } from 'react';
import { fetchHistory, downloadAttendanceReport } from '../services/api';
import { AttendanceRecord } from '../types';
import { Calendar, Clock, Search, Filter, X, Download, CalendarDays, ChevronRight, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

const Admin: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Date Filters
  const [selectedMonth, setSelectedMonth] = useState(''); // YYYY-MM
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchHistory();
      setRecords(data);
      setLoading(false);
    };
    loadData();
  }, []);

  // Handle Month Selection (Auto-sets start & end dates)
  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value; // YYYY-MM
    setSelectedMonth(val);
    
    if (val) {
      const [year, month] = val.split('-').map(Number);
      // Create date objects using local time construction
      // Start of month: 1st day
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      
      // End of month: Day 0 of next month gets the last day of current month
      const lastDay = new Date(year, month, 0).getDate();
      const end = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

      setStartDate(start);
      setEndDate(end);
    } else {
      setStartDate('');
      setEndDate('');
    }
  };

  // Handle manual date range changes (clears month selector if custom range is picked)
  const handleRangeChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') setStartDate(value);
    else setEndDate(value);
    setSelectedMonth(''); // Clear month preset if manually tweaking
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Masuk': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Pulang': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Terlambat': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Convert record timestamp to YYYY-MM-DD format (Local Time)
    const d = new Date(r.timestamp);
    const recordDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    let matchesStart = true;
    if (startDate) {
      matchesStart = recordDate >= startDate;
    }

    let matchesEnd = true;
    if (endDate) {
      matchesEnd = recordDate <= endDate;
    }

    return matchesSearch && matchesStart && matchesEnd;
  });

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedMonth('');
    setSearchTerm('');
  };

  const handleDownloadReport = async () => {
    if (!selectedMonth) {
      Swal.fire({
        title: 'Pilih Bulan',
        text: 'Silakan pilih filter bulan terlebih dahulu untuk mengunduh laporan bulanan.',
        icon: 'warning',
        background: '#1e293b',
        color: '#fff',
        confirmButtonColor: '#10b981'
      });
      return;
    }

    setIsDownloading(true);

    try {
      const [year, month] = selectedMonth.split('-').map(Number);
      
      // Call Service API
      const blob = await downloadAttendanceReport(month, year);
      
      // Create a link element, hide it, direct it towards the blob, and then 'click' it programmatically
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_absensi_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      if (link.parentNode) link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      Swal.fire({
        title: 'Unduhan Berhasil',
        text: 'Laporan bulanan telah berhasil diunduh.',
        icon: 'success',
        background: '#1e293b',
        color: '#fff',
        confirmButtonColor: '#10b981',
        timer: 2000
      });

    } catch (error) {
      console.error(error);
      Swal.fire({
        title: 'Gagal',
        text: 'Terjadi kesalahan saat mengunduh laporan.',
        icon: 'error',
        background: '#1e293b',
        color: '#fff'
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const hasFilters = startDate || endDate || searchTerm || selectedMonth;

  // Pretty date formatter
  const formatDatePretty = (isoString: string) => {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(d);
  };

  return (
    <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Absensi</h1>
          <p className="text-gray-400">Pantau kehadiran dan unduh laporan bulanan.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
             <button
            onClick={handleDownloadReport}
            disabled={isDownloading}
            className="flex items-center justify-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none font-medium"
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Mengunduh...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Unduh CSV (Server)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 p-4 rounded-2xl mb-6 shadow-xl">
        <div className="flex flex-col xl:flex-row gap-4 justify-between">
          
          <div className="flex flex-col md:flex-row gap-4">
            {/* Month Picker (Primary Filter) */}
            <div className="relative group min-w-[200px]">
              <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Filter Bulan (Wajib untuk CSV)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CalendarDays className="h-4 w-4 text-primary" />
                </div>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  className="bg-dark-900/50 border border-dark-600 text-gray-200 text-sm rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary block w-full pl-10 p-2.5 placeholder-gray-500 transition-all hover:bg-dark-900"
                />
              </div>
            </div>

            {/* Manual Date Range (Secondary) */}
            <div className="flex gap-2 items-end">
               <div className="relative group w-full md:w-auto">
                 <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Dari Tanggal</label>
                 <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleRangeChange('start', e.target.value)}
                  className="bg-dark-900/50 border border-dark-600 text-gray-300 text-sm rounded-xl focus:ring-1 focus:ring-primary focus:border-primary block w-full p-2.5 px-3 min-w-[130px]"
                />
               </div>
               <div className="pb-3 text-gray-600">
                  <ChevronRight size={16} />
               </div>
               <div className="relative group w-full md:w-auto">
                  <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => handleRangeChange('end', e.target.value)}
                    min={startDate}
                    className="bg-dark-900/50 border border-dark-600 text-gray-300 text-sm rounded-xl focus:ring-1 focus:ring-primary focus:border-primary block w-full p-2.5 px-3 min-w-[130px]"
                  />
               </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-end">
            {/* Search Input */}
            <div className="relative w-full md:w-64">
               <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Cari Karyawan</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="bg-dark-900/50 border border-dark-600 text-gray-200 text-sm rounded-xl focus:ring-1 focus:ring-primary focus:border-primary block w-full pl-10 p-2.5"
                  placeholder="Nama..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Clear Button */}
            {hasFilters && (
              <button 
                onClick={clearFilters}
                className="h-[42px] px-4 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-colors text-sm font-medium whitespace-nowrap flex items-center"
              >
                <X className="w-4 h-4 mr-1.5" />
                Reset
              </button>
            )}
          </div>

        </div>
      </div>

      <div className="bg-dark-800 border border-dark-700 rounded-2xl overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center text-primary gap-4">
             <div className="animate-spin rounded-full h-12 w-12 border-4 border-dark-700 border-t-primary"></div>
             <span className="text-sm font-medium animate-pulse">Memuat Data Absensi...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="bg-dark-900/80 text-xs uppercase font-bold text-gray-400 tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-5">Karyawan</th>
                  <th scope="col" className="px-6 py-5">Tanggal & Waktu</th>
                  <th scope="col" className="px-6 py-5">Status</th>
                  <th scope="col" className="px-6 py-5">AI Score</th>
                  <th scope="col" className="px-6 py-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50">
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-dark-700/30 transition-all group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-dark-700 to-dark-600 flex items-center justify-center text-gray-400 font-bold overflow-hidden border border-dark-600 group-hover:border-primary/50 transition-colors">
                              {record.photoUrl ? (
                                <img src={record.photoUrl} alt={record.name} className="w-full h-full object-cover" />
                              ) : (
                                record.name.charAt(0)
                              )}
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-dark-800 ${record.status === 'Masuk' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                          </div>
                          <div>
                            <div className="font-semibold text-gray-200 group-hover:text-primary transition-colors">{record.name}</div>
                            <div className="text-xs text-gray-500">ID: #{record.id.toString().padStart(4, '0')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-gray-300 font-medium mb-0.5">
                            {formatDatePretty(record.timestamp)}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs text-primary/80">
                            <Clock size={12} />
                            {new Date(record.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(record.status)}`}>
                          {record.status === 'Masuk' && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse"></div>}
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 w-24 h-1.5 bg-dark-900 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${record.score > 90 ? 'bg-emerald-500' : record.score > 75 ? 'bg-amber-500' : 'bg-red-500'}`} 
                              style={{ width: `${record.score}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-medium text-gray-400 w-8">{record.score}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-gray-500 hover:text-white text-xs font-medium transition-colors border border-dark-600 hover:border-gray-400 px-3 py-1.5 rounded-lg">
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <div className="w-16 h-16 bg-dark-900 rounded-full flex items-center justify-center mb-4">
                          <Filter className="w-8 h-8 opacity-40" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-300 mb-1">Data Tidak Ditemukan</h3>
                        <p className="text-sm opacity-60 max-w-xs mx-auto">
                          Coba sesuaikan filter bulan atau tanggal untuk melihat data absensi.
                        </p>
                        {hasFilters && (
                          <button onClick={clearFilters} className="mt-4 text-primary hover:text-primary/80 text-sm font-medium">
                            Hapus Filter
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;