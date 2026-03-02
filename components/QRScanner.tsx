'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

interface QRScannerProps {
  onResult: (text: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onResult, onClose }: QRScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let html5QrCode: unknown;

    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;
        html5QrCode = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText: string) => {
            // Extract code from URL if needed
            const match = decodedText.match(/\/receive\?code=(\d{6})/);
            const code = match ? match[1] : decodedText.replace(/\D/g, '').slice(0, 6);
            if (code.length === 6) {
              onResult(code);
            }
          },
          undefined
        );
      } catch (err: unknown) {
        if (err instanceof Error) {
          if (err.name === 'NotAllowedError') {
            setError('Camera permission denied. Please allow camera access.');
          } else {
            setError('Could not start camera. Please enter code manually.');
          }
        }
      }
    };

    startScanner();

    return () => {
      if (html5QrCode && typeof html5QrCode === 'object' && 'stop' in html5QrCode) {
        (html5QrCode as { stop: () => Promise<void> }).stop().catch(() => {});
      }
    };
  }, [onResult]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111118] border border-white/10 rounded-2xl p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-400" />
            <span className="font-semibold text-white">Scan QR Code</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error ? (
          <div className="text-center py-8">
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-slate-300 transition-colors"
            >
              Enter code manually
            </button>
          </div>
        ) : (
          <div ref={containerRef}>
            <div
              id="qr-reader"
              className="rounded-xl overflow-hidden"
            />
            <p className="text-center text-slate-500 text-sm mt-3">
              Point camera at the QR code
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
