'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, RotateCcw, Users } from 'lucide-react';
import FileDropzone from '@/components/FileDropzone';
import CodeDisplay from '@/components/CodeDisplay';
import TransferProgress from '@/components/TransferProgress';
import { useSendFile } from '@/hooks/useSendFile';
import { formatBytes } from '@/lib/utils';

export default function SendPage() {
  const { status, startSend, reset } = useSendFile();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setSelectedFile(file);
      startSend(file);
    },
    [startSend]
  );

  const handleReset = () => {
    reset();
    setSelectedFile(null);
  };

  const appUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? '';

  const receiveUrl = status.code
    ? `${appUrl}/receive?code=${status.code}`
    : '';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Send a File</h1>
          <p className="text-slate-400">
            Select a file to get a code. Share it with the receiver.
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 space-y-6"
        >
          <AnimatePresence mode="wait">
            {/* Idle: file picker */}
            {status.state === 'idle' && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <FileDropzone onFile={handleFile} />
              </motion.div>
            )}

            {/* Creating */}
            {status.state === 'creating' && (
              <motion.div key="creating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"
                  />
                </div>
                <p className="text-white font-medium">Creating transfer room…</p>
                {selectedFile && (
                  <p className="text-slate-500 text-sm">{selectedFile.name} · {formatBytes(selectedFile.size)}</p>
                )}
              </motion.div>
            )}

            {/* Waiting for receiver */}
            {status.state === 'waiting' && status.code && (
              <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <Users className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <p className="text-amber-400 font-medium text-sm">Waiting for receiver</p>
                    <p className="text-slate-400 text-xs mt-0.5">Share the code or QR — transfer starts automatically when they connect</p>
                  </div>
                </div>
                <CodeDisplay code={status.code} receiveUrl={receiveUrl} />
                {selectedFile && (
                  <div className="pt-2 border-t border-white/5 text-center">
                    <p className="text-slate-500 text-sm">
                      📁 {selectedFile.name} · {formatBytes(selectedFile.size)}
                    </p>
                  </div>
                )}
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
                <p className="text-white font-medium">Establishing connection…</p>
                <p className="text-slate-500 text-sm">Setting up encrypted P2P channel</p>
              </motion.div>
            )}

            {/* Transferring */}
            {status.state === 'transferring' && selectedFile && (
              <motion.div key="transferring" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-2">
                <TransferProgress
                  progress={status.progress}
                  fileName={selectedFile.name}
                  fileSize={selectedFile.size}
                  fileType={selectedFile.type}
                  bytes={status.bytesSent}
                  speed={status.speed}
                  label="Sending"
                />
              </motion.div>
            )}

            {/* Done */}
            {status.state === 'done' && selectedFile && (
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
                  <p className="text-white font-semibold text-lg">Transfer Complete!</p>
                  <p className="text-slate-400 text-sm mt-1">
                    {selectedFile.name} delivered successfully
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Send another file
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
                  <p className="text-white font-semibold">Something went wrong</p>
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

        {/* Help text */}
        {status.state === 'idle' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-slate-600 text-sm mt-4"
          >
            The receiver must be online when you share. Both devices need to be connected simultaneously.
          </motion.p>
        )}
      </div>
    </div>
  );
}
