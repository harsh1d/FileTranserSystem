'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Upload, Download, Shield, Zap, Wifi, Lock } from 'lucide-react';

const features = [
  {
    icon: <Wifi className="w-5 h-5 text-blue-400" />,
    title: 'Direct P2P',
    desc: 'Files go straight between browsers via WebRTC. No server storage.',
  },
  {
    icon: <Zap className="w-5 h-5 text-purple-400" />,
    title: 'Instant Transfer',
    desc: 'Full network speed. No upload bottleneck, no download wait.',
  },
  {
    icon: <Lock className="w-5 h-5 text-green-400" />,
    title: 'End-to-End',
    desc: 'WebRTC encrypts your data in transit. We never see your files.',
  },
  {
    icon: <Shield className="w-5 h-5 text-orange-400" />,
    title: 'Any File Type',
    desc: 'Images, videos, documents, archives — any format, any size.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-6"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            No signup · No storage · 100% P2P
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-tight"
          >
            Drop a file.
            <br />
            <span className="gradient-text">Share instantly.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-xl text-slate-400 mb-12 max-w-xl mx-auto leading-relaxed"
          >
            Transfer any file directly between two browsers using a{' '}
            <span className="text-white font-medium">6-digit code</span> or{' '}
            <span className="text-white font-medium">QR scan</span>.
            No account, no storage, just pure speed.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/send"
              className="group flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-lg transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-105"
            >
              <Upload className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Send a File
            </Link>
            <Link
              href="/receive"
              className="group flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-semibold text-lg transition-all hover:scale-105"
            >
              <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Receive a File
            </Link>
          </motion.div>
        </motion.div>

        {/* Animated visual */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-20 relative"
        >
          <div className="flex items-center gap-6 md:gap-10">
            {/* Sender device */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="glass rounded-2xl p-6 w-36 md:w-44 text-center"
            >
              <div className="text-3xl mb-2">💻</div>
              <p className="text-xs text-slate-400">Sender</p>
              <div className="mt-2 px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/20">
                <p className="text-blue-400 font-mono text-xs font-bold tracking-widest">4 8 2 9 1 7</p>
              </div>
            </motion.div>

            {/* Transfer animation */}
            <div className="flex flex-col items-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ x: [0, 30, 0], opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
                  className="w-2 h-2 rounded-full bg-blue-400"
                />
              ))}
            </div>

            {/* Receiver device */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="glass rounded-2xl p-6 w-36 md:w-44 text-center"
            >
              <div className="text-3xl mb-2">📱</div>
              <p className="text-xs text-slate-400">Receiver</p>
              <div className="mt-2 px-2 py-1 rounded-md bg-green-500/10 border border-green-500/20">
                <p className="text-green-400 text-xs font-medium">✓ Received</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6 hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-white">{f.title}</h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center">
        <p className="text-slate-600 text-sm">
          DropSend — Files transfer directly between browsers. Nothing is stored on our servers.
        </p>
      </footer>
    </div>
  );
}
