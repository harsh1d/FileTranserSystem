'use client';

import { motion } from 'framer-motion';
import { formatBytes, formatSpeed, formatETA, getFileIcon } from '@/lib/utils';

interface TransferProgressProps {
  progress: number;
  fileName: string;
  fileSize: number;
  fileType: string;
  bytes: number;
  speed: number;
  label?: string;
}

export default function TransferProgress({
  progress,
  fileName,
  fileSize,
  fileType,
  bytes,
  speed,
  label = 'Transferring',
}: TransferProgressProps) {
  const remaining = speed > 0 ? (fileSize - bytes) / speed : Infinity;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full space-y-5"
    >
      {/* File info */}
      <div className="flex items-center gap-3">
        <div className="text-3xl">{getFileIcon(fileType)}</div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white truncate">{fileName}</p>
          <p className="text-slate-400 text-sm">{formatBytes(fileSize)}</p>
        </div>
        <span className="text-2xl font-bold text-blue-400 font-mono tabular-nums">
          {progress}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative h-3 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: 'linear', duration: 0.3 }}
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400 progress-glow"
        />
        {/* Shimmer overlay */}
        <div className="absolute inset-0 shimmer pointer-events-none" />
      </div>

      {/* Stats */}
      <div className="flex justify-between text-sm text-slate-400">
        <span className="font-medium">{label}</span>
        <div className="flex gap-4 font-mono tabular-nums">
          <span>{formatBytes(bytes)} / {formatBytes(fileSize)}</span>
          {speed > 0 && <span className="text-blue-400">{formatSpeed(speed)}</span>}
          {speed > 0 && <span>{formatETA(remaining)}</span>}
        </div>
      </div>
    </motion.div>
  );
}
