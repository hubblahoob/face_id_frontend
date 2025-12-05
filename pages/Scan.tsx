import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { submitAttendance } from '../services/api';

const Scan: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startWebcam = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreamActive(true);
      }
    } catch (err) {
      setError("Tidak dapat mengakses kamera. Pastikan izin diberikan.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    startWebcam();
    return () => {
      // Cleanup stream on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startWebcam]);

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsLoading(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      // Flip horizontally for natural mirror feel if facingMode is user
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to blob
      canvas.toBlob(async (blob) => {
        if (blob) {
          const result = await submitAttendance(blob);
          setIsLoading(false);

          if (result.success) {
            Swal.fire({
              title: 'Berhasil!',
              text: `Selamat datang, ${result.data?.name || 'Karyawan'}. Absensi tercatat.`,
              icon: 'success',
              background: '#1e293b',
              color: '#fff',
              confirmButtonColor: '#10b981',
              timer: 3000
            });
          } else {
            Swal.fire({
              title: 'Gagal!',
              text: result.message,
              icon: 'error',
              background: '#1e293b',
              color: '#fff',
              confirmButtonColor: '#ef4444'
            });
          }
        }
      }, 'image/jpeg', 0.9);
    }
  };

  return (
    <div className="min-h-screen pt-20 px-4 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Scan Wajah</h2>
          <p className="text-gray-400 text-sm">Posisikan wajah Anda di dalam kotak area.</p>
        </div>

        {/* Video Container */}
        <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-dark-700 mb-8">
          {!isStreamActive && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500">
              <RefreshCw className="animate-spin mr-2" /> Memuat Kamera...
            </div>
          )}
          
          {error && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 bg-dark-900 z-20">
              <AlertCircle className="w-12 h-12 mb-2" /> 
              <p>{error}</p>
              <button onClick={startWebcam} className="mt-4 px-4 py-2 bg-dark-800 rounded hover:bg-dark-700">Coba Lagi</button>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
          />

          {/* Futuristic Overlay */}
          {isStreamActive && (
            <div className="absolute inset-0 pointer-events-none">
               {/* Center Focus Box */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-primary/50 rounded-lg">
                 {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary -mb-1 -mr-1"></div>
                
                {/* Scanning Animation */}
                {!isLoading && <div className="absolute w-full h-1 bg-primary/80 shadow-[0_0_15px_rgba(99,102,241,1)] animate-scan opacity-70"></div>}
              </div>

               {/* Grid overlay */}
               <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            </div>
          )}
          
          {/* Loading Overlay */}
          {isLoading && (
             <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-white">
               <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
               <p className="font-medium tracking-wider animate-pulse">MEMPROSES WAJAH...</p>
             </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center">
          <button
            onClick={handleCapture}
            disabled={!isStreamActive || isLoading}
            className={`
              flex items-center gap-3 px-8 py-4 rounded-full font-bold text-lg shadow-xl transition-all
              ${!isStreamActive || isLoading 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-primary to-indigo-600 text-white hover:scale-105 hover:shadow-primary/50 active:scale-95'}
            `}
          >
            <Camera className="w-6 h-6" />
            Absen Sekarang
          </button>
        </div>

        {/* Hidden Canvas for Capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default Scan;
