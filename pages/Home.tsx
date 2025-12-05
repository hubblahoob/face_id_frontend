import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ShieldAlert, ScanFace } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2"></div>

      <div className="z-10 text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-dark-800 rounded-2xl mb-6 shadow-xl border border-dark-700">
          <ScanFace className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
          Sistem Absensi <span className="text-primary">Wajah</span>
        </h1>
        <p className="text-lg text-gray-400 max-w-lg mx-auto">
          Teknologi pengenalan wajah berbasis AI untuk efisiensi dan keamanan absensi perusahaan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl z-10">
        {/* Employee Card */}
        <button
          onClick={() => navigate('/scan')}
          className="group relative flex flex-col items-center justify-center p-8 bg-dark-800 hover:bg-dark-700 border border-dark-700 hover:border-primary/50 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-primary/20 hover:-translate-y-1"
        >
          <div className="p-4 bg-dark-900 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
            <User className="w-8 h-8 text-secondary" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Karyawan</h3>
          <p className="text-sm text-gray-400 text-center">
            Masuk ke halaman scan untuk melakukan absensi harian.
          </p>
          <div className="mt-6 px-6 py-2 bg-secondary/10 text-secondary text-sm font-semibold rounded-full group-hover:bg-secondary group-hover:text-white transition-colors">
            Masuk Sekarang
          </div>
        </button>

        {/* Admin Card */}
        <button
          onClick={() => navigate('/admin')}
          className="group relative flex flex-col items-center justify-center p-8 bg-dark-800 hover:bg-dark-700 border border-dark-700 hover:border-purple-500/50 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1"
        >
          <div className="p-4 bg-dark-900 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
            <ShieldAlert className="w-8 h-8 text-purple-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Administrator</h3>
          <p className="text-sm text-gray-400 text-center">
            Akses dashboard untuk melihat riwayat dan laporan absensi.
          </p>
          <div className="mt-6 px-6 py-2 bg-purple-500/10 text-purple-400 text-sm font-semibold rounded-full group-hover:bg-purple-500 group-hover:text-white transition-colors">
            Kelola Data
          </div>
        </button>
      </div>
      
      <p className="mt-12 text-xs text-gray-600">v1.0.0 • Microservices Architecture</p>
    </div>
  );
};

export default Home;
