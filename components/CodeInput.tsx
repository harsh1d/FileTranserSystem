'use client';

import { useRef, KeyboardEvent, ClipboardEvent } from 'react';
import { motion } from 'framer-motion';

interface CodeInputProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

export default function CodeInput({ value, onChange, disabled }: CodeInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  const handleChange = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '').slice(-1);
    const arr = [...digits];
    arr[index] = clean;
    onChange(arr.join(''));
    if (clean && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const arr = [...digits];
        arr[index - 1] = '';
        onChange(arr.join(''));
        inputsRef.current[index - 1]?.focus();
      } else {
        const arr = [...digits];
        arr[index] = '';
        onChange(arr.join(''));
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(text.padEnd(6, '').slice(0, 6));
    if (text.length > 0) {
      inputsRef.current[Math.min(text.length, 5)]?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, i) => (
        <motion.input
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          ref={(el) => { inputsRef.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`
            w-12 h-14 text-center text-2xl font-bold font-mono rounded-xl border transition-all
            bg-white/5 text-white outline-none
            ${d
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-white/10 focus:border-blue-400 focus:bg-white/5'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        />
      ))}
    </div>
  );
}
