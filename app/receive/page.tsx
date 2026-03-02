'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, RotateCcw, Camera, Download } from 'lucide-react';
import CodeInput from '@/components/CodeInput';
import TransferProgress from '@/components/TransferProgress';
import QRScanner from '@/components/QRScanner';
import { useReceiveFile } from '@/hooks/useReceiveFile';
import { formatBytes } from '@/lib/utils';

function ReceiveContent() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const { status, joinRoom, reset } = useReceiveFile();

  // Auto-fill code from URL param
  useEffect(() => {
    const c = searchParams.get('code');
    if (c && /^\d{6}$/.test(c)) {
      setCode(c);
    }
  }, [searchParams]);

  // Auto-join when code from URL
  useEffect(() => {
    const c = searchParams.get('code');
    if (c && /^\d{6}$/.test(c) && status.state === 'idle') {
      joinRoom(c);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = useCallback(() => {
    if (code.length === 6) joinRoom(code);
  }, [code, joinRoom]);

  const handleScan = useCallback((scanned: string) => {
    setShowScanner(false);
    setCode(scanned);
    joinRoom(scanned);
  }, [joinRoom]);

  const handleReset = () => {
    reset();
    setCode('');
  };

  const isIdle = status.state === 'idle';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {showScanner && (
        <QRScanner onResult={handleScan} onClose={() => setShowScanner(false)} />
      )}

      <div className="w-full max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Receive a File</h1>
          <p className="text-slate-400">
            Enter the 6-digit code from the sender to start receiving.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 space-y-6"
        >
          <AnimatePresence mode="wait">
            {/* Idle/validating: code input */}
            {(isIdle || status.state === 'validating') && (
              <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="space-y-3">
                  <p className="text-slate-400 text-sm text-center font-medium uppercase tracking-widest">
                    Enter 6-digit code
                  </p>
                  <CodeInput
                    value={code}
                    onChange={setCode}
                    disabled={status.state === 'validating'}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleSubmit}
                    disabled={code.length < 6 || status.state === 'validating'}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition-all"
                  >
                    {status.state === 'validating' ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                        Connecting…
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Receive File
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/5" />
                    <span className="text-slate-600 text-xs">or</span>
                    <div className="flex-1 h-px bg-white/5" />
                  </div>

                  <button
                    onClick={() => setShowScanner(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-medium text-sm transition-all"
                  >
                    <Camera className="w-4 h-4" />
                    Scan QR Code
                  </button>
                </div>
              </motion.div>
            )}

            {/* Connecting */}
            {status.state === 'connecting' && (
              <motion.div key="connecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center space-y-4">
                <div className="relative w-14 h-14 mx-auto">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center pulse-ring">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                      className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-white font-medium">Connecting to sender…</p>
                  {status.fileName && (
                    <p className="text-slate-400 text-sm mt-1">
                      📁 {status.fileName} · {formatBytes(status.fileSize)}
                    </p>
                  )}
                </div>
                <p className="text-slate-500 text-xs">Establishing encrypted P2P channel</p>
              </motion.div>
            )}

            {/* Receiving */}
            {status.state === 'receiving' && status.fileName && (
              <motion.div key="receiving" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-2">
                <TransferProgress
                  progress={status.progress}
                  fileName={status.fileName}
                  fileSize={status.fileSize}
                  fileType={status.fileType ?? ''}
                  bytes={status.bytesReceived}
                  speed={status.speed}
                  label="Receiving"
                />
              </motion.div>
            )}

            {/* Done */}
            {status.state === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="py-8 text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-16 h-16 mx-auto rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center"
                >
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </motion.div>
                <div>
                  <p className="text-white font-semibold text-lg">File Received!</p>
                  {status.fileName && (
                    <p className="text-slate-400 text-sm mt-1">
                      {status.fileName} · {formatBytes(status.fileSize)}
                    </p>
                  )}
                  <p className="text-slate-500 text-xs mt-2">Check your downloads folder</p>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Receive another
                </button>
              </motion.div>
            )}

            {/* Error */}
            {status.state === 'error' && (
              <motion.div key="error" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="py-8 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
                <div>
                  <p className="text-white font-semibold">Connection Failed</p>
                  <p className="text-red-400 text-sm mt-1">{status.error}</p>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {isIdle && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-slate-600 text-sm mt-4"
          >
            The sender must be online and waiting for you to connect.
          </motion.p>
        )}
      </div>
    </div>
  );
}

export default function ReceivePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" /></div>}>
      <ReceiveContent />
    </Suspense>
  );
}
