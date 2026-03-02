'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatBytes, getFileIcon } from '@/lib/utils';

interface FileDropzoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
}

export default function FileDropzone({ onFile, disabled }: FileDropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) onFile(accepted[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    maxFiles: 1,
    disabled,
  });

  const file = acceptedFiles[0];

  return (
    <div
      {...getRootProps()}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center
        transition-all duration-300 select-none
        ${isDragActive
          ? 'border-blue-400 bg-blue-500/10 scale-[1.02]'
          : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input {...getInputProps()} />

      {file ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="text-5xl">{getFileIcon(file.type)}</div>
          <div>
            <p className="font-semibold text-white text-lg truncate max-w-xs">{file.name}</p>
            <p className="text-slate-400 text-sm mt-1">{formatBytes(file.size)}</p>
          </div>
          <p className="text-slate-500 text-xs mt-1">Click or drop to change file</p>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center"
          >
            {isDragActive ? (
              <File className="w-8 h-8 text-blue-400" />
            ) : (
              <Upload className="w-8 h-8 text-blue-400" />
            )}
          </motion.div>
          <div>
            <p className="text-white font-semibold text-lg">
              {isDragActive ? 'Drop your file here' : 'Drag & drop any file'}
            </p>
            <p className="text-slate-400 text-sm mt-1">or click to browse</p>
          </div>
          <p className="text-slate-600 text-xs">Supports any file type and size</p>
        </div>
      )}
    </div>
  );
}
