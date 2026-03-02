'use client';

import Link from 'next/link';
import { Upload, Download, Zap } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
            <Zap className="w-4 h-4 text-blue-400" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">
            Drop<span className="text-blue-400">Send</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/send"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
          >
            <Upload className="w-4 h-4" />
            Send
          </Link>
          <Link
            href="/receive"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white transition-all"
          >
            <Download className="w-4 h-4" />
            Receive
          </Link>
        </div>
      </div>
    </nav>
  );
}
