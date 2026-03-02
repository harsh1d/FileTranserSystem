'use client';

import { useCallback, useRef, useState } from 'react';
import { createPeerConnection, sendFileInChunks } from '@/lib/webrtc';

export type SendState =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'transferring'
  | 'done'
  | 'error';

export interface SendFileState {
  state: SendState;
  code: string | null;
  progress: number; // 0-100
  bytesSent: number;
  speed: number; // bytes/s
  error: string | null;
}

export function useSendFile() {
  const [status, setStatus] = useState<SendFileState>({
    state: 'idle',
    code: null,
    progress: 0,
    bytesSent: 0,
    speed: 0,
    error: null,
  });

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<RTCDataChannel | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastBytesRef = useRef<number>(0);

  const cleanup = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    channelRef.current?.close();
    pcRef.current?.close();
  }, []);

  const startSend = useCallback(async (file: File) => {
    try {
      setStatus({ state: 'creating', code: null, progress: 0, bytesSent: 0, speed: 0, error: null });

      const pc = createPeerConnection();
      pcRef.current = pc;

      const channel = pc.createDataChannel('file', { ordered: true });
      channelRef.current = channel;

      // Collect ICE candidates and send them after offer is created
      const iceCandidates: RTCIceCandidateInit[] = [];
      pc.onicecandidate = ({ candidate }) => {
        if (candidate) iceCandidates.push(candidate.toJSON());
      };

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Wait for ICE gathering to complete
      await new Promise<void>((resolve) => {
        if (pc.iceGatheringState === 'complete') { resolve(); return; }
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') resolve();
        };
        setTimeout(resolve, 3000); // max 3s
      });

      // Create room on server
      const res = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          offer: pc.localDescription!.toJSON(),
        }),
      });

      if (!res.ok) throw new Error('Failed to create room');
      const { code } = await res.json();

      // Upload ICE candidates
      for (const candidate of iceCandidates) {
        await fetch(`/api/signal/${code}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'ice', role: 'sender', data: candidate }),
        });
      }

      setStatus((s) => ({ ...s, state: 'waiting', code }));

      // Poll for answer
      pollRef.current = setInterval(async () => {
        try {
          const ansRes = await fetch(`/api/signal/${code}?type=answer`);
          const { answer } = await ansRes.json();
          if (!answer) return;

          clearInterval(pollRef.current!);
          setStatus((s) => ({ ...s, state: 'connecting' }));

          await pc.setRemoteDescription(new RTCSessionDescription(answer));

          // Apply receiver ICE candidates
          const iceRes = await fetch(`/api/signal/${code}?type=ice&role=receiver`);
          const { candidates } = await iceRes.json();
          for (const c of candidates ?? []) {
            await pc.addIceCandidate(new RTCIceCandidate(c));
          }
        } catch (e) {
          console.error('Polling error:', e);
        }
      }, 1500);

      // When data channel opens, start sending
      channel.onopen = async () => {
        if (pollRef.current) clearInterval(pollRef.current);
        setStatus((s) => ({ ...s, state: 'transferring' }));
        lastTimeRef.current = Date.now();
        lastBytesRef.current = 0;

        await sendFileInChunks(channel, file, (sent, total) => {
          const now = Date.now();
          const elapsed = (now - lastTimeRef.current) / 1000;
          const speed = elapsed > 0 ? (sent - lastBytesRef.current) / elapsed : 0;
          lastTimeRef.current = now;
          lastBytesRef.current = sent;
          setStatus((s) => ({
            ...s,
            progress: Math.round((sent / total) * 100),
            bytesSent: sent,
            speed,
          }));
        });

        setStatus((s) => ({ ...s, state: 'done', progress: 100 }));
      };

      channel.onerror = (e) => {
        console.error('Channel error:', e);
        setStatus((s) => ({ ...s, state: 'error', error: 'Transfer failed' }));
      };

    } catch (err: unknown) {
      cleanup();
      setStatus((s) => ({
        ...s,
        state: 'error',
        error: err instanceof Error ? err.message : 'Unknown error',
      }));
    }
  }, [cleanup]);

  const reset = useCallback(() => {
    cleanup();
    setStatus({ state: 'idle', code: null, progress: 0, bytesSent: 0, speed: 0, error: null });
  }, [cleanup]);

  return { status, startSend, reset };
}
