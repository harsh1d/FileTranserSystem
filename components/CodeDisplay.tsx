'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface CodeDisplayProps {
  code: string;
  receiveUrl: string;
}

export default function CodeDisplay({ code, receiveUrl }: CodeDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyUrl = async () => {
    await navigator.clipboard.writeText(receiveUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const digits = code.split('');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6"
    >
      {/* Code digits */}
      <div>
        <p className="text-center text-slate-400 text-sm mb-3 font-medium uppercase tracking-widest">
          Transfer Code
        </p>
        <div className="flex gap-2">
          {digits.map((d, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }}
              className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center"
            >
              <span className="text-2xl font-bold text-white font-mono">{d}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Copy buttons */}
      <div className="flex gap-3">
        <button
          onClick={copyCode}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-slate-300 transition-all"
        >
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
        <button
          onClick={copyUrl}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-slate-300 transition-all"
        >
          {copiedUrl ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
          {copiedUrl ? 'Copied!' : 'Copy Link'}
        </button>
      </div>

      {/* QR code */}
      <div className="flex flex-col items-center gap-2">
        <p className="text-slate-500 text-xs uppercase tracking-widest">or scan QR code</p>
        <div className="p-4 bg-white rounded-2xl shadow-xl">
          <QRCodeSVG
            value={receiveUrl}
            size={160}
            level="M"
            includeMargin={false}
          />
        </div>
        <p className="text-slate-600 text-xs">Scan with any camera app</p>
      </div>
    </motion.div>
  );
}
