'use client'; // WAJIB ADA di Next.js App Router

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
// Sesuaikan path ini dengan lokasi file api.js Anda
// Sesuaikan path ini dengan lokasi file api.js Anda
import { submitAttendance } from '../services/api';

const Scan: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Fungsi Menyalakan Kamera
  const startWebcam = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: 'user', 
            width: { ideal: 1280 }, 
            height: { ideal: 720 } 
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreamActive(true);
      }
    } catch (err) {
      setError("Tidak dapat mengakses kamera. Pastikan izin browser diberikan.");
      console.error(err);
    }
  }, []);

  // 2. Efek saat halaman dibuka (Mount/Unmount)
  useEffect(() => {
    startWebcam();
    return () => {
      // Matikan kamera saat pindah halaman
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startWebcam]);

  // 3. Fungsi Capture & Kirim ke API
  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsLoading(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Sesuaikan ukuran canvas dengan video asli
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      // Efek Cermin (Mirror): Balik horizontal agar natural seperti ngaca
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert Canvas -> Blob (File Gambar) -> Kirim API
      canvas.toBlob(async (blob) => {
        if (blob) {
          // Panggil fungsi dari api.js
          const result = await submitAttendance(blob);
          
          setIsLoading(false);

          if (result.success) {
            // POPUP SUKSES
            Swal.fire({
              title: 'Berhasil!',
              text: result.message, // "Halo Ridwan..."
              imageUrl: result.data.photoUrl,
              imageWidth: 200,
              imageAlt: 'Foto Bukti',
              icon: 'success',
              background: '#1e293b', // Warna gelap
              color: '#fff',
              confirmButtonColor: '#10b981'
            });
          } else {
            // POPUP GAGAL
            Swal.fire({
              title: 'Gagal!',
              text: result.message, // "Wajah tidak dikenali!"
              icon: 'error',
              background: '#1e293b',
              color: '#fff',
              confirmButtonColor: '#ef4444'
            });
          }
        }
      }, 'image/jpeg', 0.9); // Kualitas JPG 90%
    }
  };

  return (
    <div className="min-h-screen pt-20 px-4 flex flex-col items-center bg-slate-900">
      <div className="w-full max-w-2xl">
        
        {/* Judul Halaman */}
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Scan Wajah</h2>
          <p className="text-gray-400 text-sm">Posisikan wajah Anda di dalam kotak area agar terdeteksi.</p>
        </div>

        {/* Video Container */}
        <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-700 mb-8 group">
          
          {/* State: Loading Kamera / Error */}
          {!isStreamActive && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 gap-2">
              <RefreshCw className="animate-spin" /> Memuat Kamera...
            </div>
          )}
          
          {error && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 bg-slate-900 z-20 p-6 text-center">
              <AlertCircle className="w-12 h-12 mb-2" /> 
              <p>{error}</p>
              <button onClick={startWebcam} className="mt-4 px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-white text-sm">
                Coba Lagi
              </button>
            </div>
          )}

          {/* Elemen Video Asli */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100" // CSS Mirroring
          />

          {/* Overlay UI (Kotak Wajah Futuristik) */}
          {isStreamActive && (
            <div className="absolute inset-0 pointer-events-none">
               {/* Kotak Fokus Tengah */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-indigo-500/50 rounded-2xl shadow-[0_0_50px_rgba(99,102,241,0.3)]">
                 {/* Sudut-sudut Aksen */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-indigo-500 -mt-1 -ml-1 rounded-tl-lg"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-indigo-500 -mt-1 -mr-1 rounded-tr-lg"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-indigo-500 -mb-1 -ml-1 rounded-bl-lg"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-indigo-500 -mb-1 -mr-1 rounded-br-lg"></div>
                
                {/* Animasi Garis Scanning (Naik Turun) */}
                {!isLoading && (
                    <div className="absolute w-full h-1 bg-indigo-400/80 shadow-[0_0_15px_rgba(99,102,241,1)] animate-scan opacity-80"></div>
                )}
              </div>

               {/* Grid Pattern Background Overlay */}
               <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            </div>
          )}
          
          {/* Overlay Loading (Saat Mengirim Data) */}
          {isLoading && (
             <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-white">
               <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
               <p className="font-medium tracking-wider animate-pulse text-indigo-300">MEMPROSES WAJAH...</p>
             </div>
          )}
        </div>

        {/* Tombol Absen */}
        <div className="flex justify-center">
          <button
            onClick={handleCapture}
            disabled={!isStreamActive || isLoading}
            className={`
              flex items-center gap-3 px-10 py-4 rounded-full font-bold text-lg shadow-2xl transition-all transform duration-200
              ${!isStreamActive || isLoading 
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:scale-105 hover:shadow-indigo-500/40 active:scale-95'}
            `}
          >
            <Camera className="w-6 h-6" />
            <span>{isLoading ? 'Sedang Memproses...' : 'Absen Sekarang'}</span>
          </button>
        </div>

        {/* Canvas Tersembunyi (Untuk Screenshot) */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Tambahan CSS Animasi Inline */}
      <style jsx>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default Scan;