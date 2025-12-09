import React, { useEffect, useState } from 'react';
import { fetchHistory, downloadAttendanceReport, fetchEmployees, addEmployee, updateEmployee, deleteEmployee } from '../services/api';
import { AttendanceRecord, Employee } from '../types';
import { Calendar, Clock, Search, Filter, X, Download, CalendarDays, ChevronRight, Loader2, Plus, Edit2, Trash2, Eye, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const Admin: React.FC = () => {
  // ===== ATTENDANCE TAB STATE =====
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // ===== EMPLOYEE TAB STATE =====
  const [activeTab, setActiveTab] = useState<'attendance' | 'employees'>('attendance');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeFormData, setEmployeeFormData] = useState({ name: '', email: '', photo: null as File | null });
  const [submittingForm, setSubmittingForm] = useState(false);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchHistory();
      setRecords(data);
      setLoading(false);
    };
    loadData();
  }, []);

  // ===== LOAD EMPLOYEES DATA =====
  useEffect(() => {
    if (activeTab === 'employees') {
      loadEmployees();
    }
  }, [activeTab]);

  const loadEmployees = async () => {
    setEmployeesLoading(true);
    try {
      const data = await fetchEmployees();
      setEmployees(data);
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: 'Error',
        text: 'Gagal memuat data karyawan.',
        icon: 'error',
        background: '#1e293b',
        color: '#fff',
      });
    } finally {
      setEmployeesLoading(false);
    }
  };

  // ===== ATTENDANCE FUNCTIONS =====
  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSelectedMonth(val);
    
    if (val) {
      const [year, month] = val.split('-').map(Number);
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const end = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

      setStartDate(start);
      setEndDate(end);
    } else {
      setStartDate('');
      setEndDate('');
    }
  };

  const handleRangeChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') setStartDate(value);
    else setEndDate(value);
    setSelectedMonth('');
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
    const d = new Date(r.timestamp);
    const recordDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    let matchesStart = true;
    if (startDate) matchesStart = recordDate >= startDate;

    let matchesEnd = true;
    if (endDate) matchesEnd = recordDate <= endDate;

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
      const blob = await downloadAttendanceReport(month, year);
      
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_absensi_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      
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
  
  const formatDatePretty = (isoString: string) => {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(d);
  };

  // ===== EMPLOYEE CRUD FUNCTIONS =====
  const openAddEmployeeModal = () => {
    setEditingEmployee(null);
    setEmployeeFormData({ name: '', email: '', photo: null });
    setShowEmployeeModal(true);
  };

  const openEditEmployeeModal = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeFormData({ name: employee.name, email: employee.email, photo: null });
    setShowEmployeeModal(true);
  };

  const closeEmployeeModal = () => {
    setShowEmployeeModal(false);
    setEditingEmployee(null);
    setEmployeeFormData({ name: '', email: '', photo: null });
  };

  const handleEmployeeFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;
    if (name === 'photo' && files) {
      setEmployeeFormData(prev => ({ ...prev, photo: files[0] }));
    } else {
      setEmployeeFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmitEmployeeForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!employeeFormData.name.trim() || !employeeFormData.email.trim()) {
      Swal.fire({
        title: 'Validasi Error',
        text: 'Nama dan email wajib diisi.',
        icon: 'warning',
        background: '#1e293b',
        color: '#fff',
      });
      return;
    }

    if (editingEmployee && !employeeFormData.photo) {
      Swal.fire({
        title: 'Validasi Error',
        text: 'Foto wajah wajib diupload untuk update.',
        icon: 'warning',
        background: '#1e293b',
        color: '#fff',
      });
      return;
    }

    if (!editingEmployee && !employeeFormData.photo) {
      Swal.fire({
        title: 'Validasi Error',
        text: 'Foto wajah wajib diupload untuk tambah karyawan.',
        icon: 'warning',
        background: '#1e293b',
        color: '#fff',
      });
      return;
    }

    setSubmittingForm(true);

    try {
      let result;

      if (editingEmployee) {
        // UPDATE
        result = await updateEmployee(editingEmployee.id, employeeFormData.name, employeeFormData.email, employeeFormData.photo!);
      } else {
        // ADD
        result = await addEmployee(employeeFormData.name, employeeFormData.email, employeeFormData.photo!);
      }

      if (result.success) {
        Swal.fire({
          title: 'Berhasil!',
          text: result.message,
          icon: 'success',
          background: '#1e293b',
          color: '#fff',
          confirmButtonColor: '#10b981'
        });
        closeEmployeeModal();
        loadEmployees();
      } else {
        Swal.fire({
          title: 'Gagal',
          text: result.message,
          icon: 'error',
          background: '#1e293b',
          color: '#fff'
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: 'Error',
        text: 'Terjadi kesalahan sistem.',
        icon: 'error',
        background: '#1e293b',
        color: '#fff'
      });
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleDeleteEmployee = async (employee: Employee) => {
    Swal.fire({
      title: 'Hapus Karyawan?',
      text: `Apakah Anda yakin ingin menghapus ${employee.name}?`,
      icon: 'warning',
      background: '#1e293b',
      color: '#fff',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const deleteResult = await deleteEmployee(employee.id);
          
          if (deleteResult.success) {
            Swal.fire({
              title: 'Berhasil!',
              text: deleteResult.message,
              icon: 'success',
              background: '#1e293b',
              color: '#fff',
              confirmButtonColor: '#10b981'
            });
            loadEmployees();
          } else {
            Swal.fire({
              title: 'Gagal',
              text: deleteResult.message,
              icon: 'error',
              background: '#1e293b',
              color: '#fff'
            });
          }
        } catch (error) {
          console.error(error);
          Swal.fire({
            title: 'Error',
            text: 'Terjadi kesalahan saat menghapus.',
            icon: 'error',
            background: '#1e293b',
            color: '#fff'
          });
        }
      }
    });
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(employeeSearchTerm.toLowerCase())
  );
    
  return (
    <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Admin</h1>
          <p className="text-gray-400">Kelola absensi dan data karyawan.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-slate-700">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-6 py-3 font-medium border-b-2 transition-all ${
            activeTab === 'attendance'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-gray-300'
          }`}
        >
          📊 Data Absensi
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`px-6 py-3 font-medium border-b-2 transition-all ${
            activeTab === 'employees'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-gray-300'
          }`}
        >
          👥 Kelola Karyawan
        </button>
      </div>

      {/* ===== ATTENDANCE TAB ===== */}
      {activeTab === 'attendance' && (
        <>
          {/* Filters Toolbar */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-4 rounded-2xl mb-6 shadow-xl">
            <div className="flex flex-col xl:flex-row gap-4 justify-between">
              
              <div className="flex flex-col md:flex-row gap-4">
                {/* Month Picker */}
                <div className="relative group min-w-[200px]">
                  <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Filter Bulan</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CalendarDays className="h-4 w-4 text-indigo-500" />
                    </div>
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={handleMonthChange}
                      className="bg-slate-900/50 border border-slate-600 text-gray-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 block w-full pl-10 p-2.5 placeholder-gray-500 transition-all hover:bg-slate-900"
                    />
                  </div>
                </div>

                {/* Manual Date Range */}
                <div className="flex gap-2 items-end">
                   <div className="relative group w-full md:w-auto">
                     <label className="text-xs text-gray-500 mb-1.5 block font-medium ml-1">Dari Tanggal</label>
                     <input
                      type="date"
                      value={startDate}
                      onChange={(e) => handleRangeChange('start', e.target.value)}
                      className="bg-slate-900/50 border border-slate-600 text-gray-300 text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 px-3 min-w-[130px]"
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
                        className="bg-slate-900/50 border border-slate-600 text-gray-300 text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 px-3 min-w-[130px]"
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
                      className="bg-slate-900/50 border border-slate-600 text-gray-200 text-sm rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 p-2.5"
                      placeholder="Nama..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Clear & Download Buttons */}
                <div className="flex gap-2">
                  {hasFilters && (
                    <button 
                      onClick={clearFilters}
                      className="h-[42px] px-4 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-colors text-sm font-medium whitespace-nowrap flex items-center"
                    >
                      <X className="w-4 h-4 mr-1.5" />
                      Reset
                    </button>
                  )}
                  <button
                    onClick={handleDownloadReport}
                    disabled={isDownloading}
                    className="flex items-center justify-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none font-medium"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Unduh...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        CSV
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
            {loading ? (
              <div className="p-20 flex flex-col items-center justify-center text-indigo-400 gap-4">
                 <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-indigo-500"></div>
                 <span className="text-sm font-medium animate-pulse">Memuat Data Absensi...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-400">
                  <thead className="bg-slate-900/80 text-xs uppercase font-bold text-gray-400 tracking-wider">
                    <tr>
                      <th scope="col" className="px-6 py-5">Karyawan</th>
                      <th scope="col" className="px-6 py-5">Tanggal & Waktu</th>
                      <th scope="col" className="px-6 py-5">Status</th>
                      <th scope="col" className="px-6 py-5">AI Score</th>
                      <th scope="col" className="px-6 py-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {filteredRecords.length > 0 ? (
                      filteredRecords.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-700/30 transition-all group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 flex items-center justify-center text-gray-400 font-bold overflow-hidden border border-slate-600 group-hover:border-indigo-500/50 transition-colors">
                                  {record.photoUrl ? (
                                    <img src={record.photoUrl} alt={record.name} className="w-full h-full object-cover" />
                                  ) : (
                                    record.name.charAt(0)
                                  )}
                                </div>
                                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-800 ${record.status === 'Masuk' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                              </div>
                              <div>
                                <div className="font-semibold text-gray-200 group-hover:text-indigo-400 transition-colors">{record.name}</div>
                                <div className="text-xs text-gray-500">ID: #{record.id.toString().padStart(4, '0')}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-gray-300 font-medium mb-0.5">
                                {formatDatePretty(record.timestamp)}
                              </span>
                              <span className="flex items-center gap-1.5 text-xs text-indigo-400/80">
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
                              <div className="flex-1 w-24 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-500 ${record.score > 90 ? 'bg-emerald-500' : record.score > 75 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                  style={{ width: `${record.score}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-medium text-gray-400 w-8">{record.score}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-gray-500 hover:text-indigo-400 text-xs font-medium transition-colors border border-slate-600 hover:border-indigo-400 px-3 py-1.5 rounded-lg flex items-center gap-1 ml-auto">
                              <Eye size={14} />
                              Detail
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center justify-center text-gray-500">
                            <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4">
                              <Filter className="w-8 h-8 opacity-40" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-300 mb-1">Data Tidak Ditemukan</h3>
                            <p className="text-sm opacity-60 max-w-xs mx-auto">
                              Coba sesuaikan filter bulan atau tanggal untuk melihat data absensi.
                            </p>
                            {hasFilters && (
                              <button onClick={clearFilters} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm font-medium">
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
        </>
      )}

      {/* ===== EMPLOYEES TAB ===== */}
      {activeTab === 'employees' && (
        <>
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between items-start sm:items-center">
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Cari nama atau email..."
                value={employeeSearchTerm}
                onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                className="bg-slate-900/50 border border-slate-600 text-gray-200 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 block w-full pl-10 p-2.5"
              />
            </div>
            <button
              onClick={openAddEmployeeModal}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 font-medium whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Tambah Karyawan
            </button>
          </div>

          {/* Employees Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employeesLoading ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-indigo-400 gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-indigo-500"></div>
                <span className="text-sm font-medium animate-pulse">Memuat Data Karyawan...</span>
              </div>
            ) : filteredEmployees.length > 0 ? (
              filteredEmployees.map((employee) => (
                <div key={employee.id} className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-indigo-500/30 transition-all group">
                  {/* Photo */}
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-2xl font-bold text-gray-400 mb-4 mx-auto border border-slate-700 group-hover:border-indigo-500/50 transition-colors">
                    {employee.photoUrl ? (
                      <img src={employee.photoUrl} alt={employee.name} className="w-full h-full object-cover" />
                    ) : (
                      employee.name.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Info */}
                  <h3 className="text-lg font-semibold text-white text-center mb-2">{employee.name}</h3>
                  <p className="text-sm text-gray-400 text-center mb-4 truncate">{employee.email}</p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditEmployeeModal(employee)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteEmployee(employee)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg transition-colors text-sm font-medium"
                    >
                      <Trash2 size={14} />
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500">
                <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-8 h-8 opacity-40" />
                </div>
                <h3 className="text-lg font-medium text-gray-300 mb-1">Belum ada karyawan</h3>
                <p className="text-sm opacity-60 max-w-xs mx-auto text-center mb-4">
                  Mulai dengan menambahkan karyawan baru.
                </p>
                <button
                  onClick={openAddEmployeeModal}
                  className="text-indigo-400 hover:text-indigo-300 text-sm font-medium"
                >
                  Tambah Karyawan
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ===== EMPLOYEE MODAL ===== */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editingEmployee ? 'Edit Karyawan' : 'Tambah Karyawan'}
            </h2>

            <form onSubmit={handleSubmitEmployeeForm} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nama Lengkap</label>
                <input
                  type="text"
                  name="name"
                  value={employeeFormData.name}
                  onChange={handleEmployeeFormChange}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full bg-slate-900/50 border border-slate-600 text-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={employeeFormData.email}
                  onChange={handleEmployeeFormChange}
                  placeholder="budi@example.com"
                  className="w-full bg-slate-900/50 border border-slate-600 text-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Foto Wajah {editingEmployee ? '(Opsional)' : '(Wajib)'}
                </label>
                <div className="relative">
                  <input
                    type="file"
                    name="photo"
                    onChange={handleEmployeeFormChange}
                    accept="image/*"
                    className="hidden"
                    id="photo-input"
                  />
                  <label
                    htmlFor="photo-input"
                    className="flex items-center justify-center w-full bg-slate-900/50 border-2 border-dashed border-slate-600 rounded-lg p-6 cursor-pointer hover:border-indigo-500 transition-colors"
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">📷</div>
                      {employeeFormData.photo ? (
                        <p className="text-sm text-indigo-400 font-medium">{employeeFormData.photo.name}</p>
                      ) : (
                        <>
                          <p className="text-sm text-gray-300 font-medium">Klik untuk upload foto</p>
                          <p className="text-xs text-gray-500 mt-1">JPG, PNG (Max 5MB)</p>
                        </>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeEmployeeModal}
                  disabled={submittingForm}
                  className="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingForm}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submittingForm ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    'Simpan'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};