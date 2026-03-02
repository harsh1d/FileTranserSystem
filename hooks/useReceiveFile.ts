'use client';

import { useCallback, useRef, useState } from 'react';
import { createPeerConnection, triggerDownload } from '@/lib/webrtc';

export type ReceiveState =
  | 'idle'
  | 'validating'
  | 'connecting'
  | 'receiving'
  | 'done'
  | 'error';

export interface ReceiveFileState {
  state: ReceiveState;
  fileName: string | null;
  fileSize: number;
  fileType: string | null;
  progress: number;
  bytesReceived: number;
  speed: number;
  error: string | null;
}

export function useReceiveFile() {
  const [status, setStatus] = useState<ReceiveFileState>({
    state: 'idle',
    fileName: null,
    fileSize: 0,
    fileType: null,
    progress: 0,
    bytesReceived: 0,
    speed: 0,
    error: null,
  });

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const chunksRef = useRef<ArrayBuffer[]>([]);
  const lastTimeRef = useRef<number>(0);
  const lastBytesRef = useRef<number>(0);

  const cleanup = useCallback(() => {
    pcRef.current?.close();
  }, []);

  const joinRoom = useCallback(async (code: string) => {
    try {
      setStatus({ state: 'validating', fileName: null, fileSize: 0, fileType: null, progress: 0, bytesReceived: 0, speed: 0, error: null });

      // Validate code and get file meta
      const existsRes = await fetch(`/api/room/${code}/exists`);
      if (!existsRes.ok) {
        throw new Error('Invalid code. No active transfer found.');
      }
      const { meta } = await existsRes.json();

      setStatus((s) => ({
        ...s,
        state: 'connecting',
        fileName: meta?.fileName ?? null,
        fileSize: meta?.fileSize ?? 0,
        fileType: meta?.fileType ?? null,
      }));

      // Get offer
      const offerRes = await fetch(`/api/signal/${code}?type=offer`);
      const { offer } = await offerRes.json();
      if (!offer) throw new Error('No offer available yet. Sender may have disconnected.');

      const pc = createPeerConnection();
      pcRef.current = pc;

      // Collect ICE candidates
      const iceCandidates: RTCIceCandidateInit[] = [];
      pc.onicecandidate = ({ candidate }) => {
        if (candidate) iceCandidates.push(candidate.toJSON());
      };

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Wait for ICE gathering
      await new Promise<void>((resolve) => {
        if (pc.iceGatheringState === 'complete') { resolve(); return; }
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') resolve();
        };
        setTimeout(resolve, 3000);
      });

      // Send answer to server
      await fetch(`/api/signal/${code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'answer', data: pc.localDescription!.toJSON() }),
      });

      // Send ICE candidates
      for (const candidate of iceCandidates) {
        await fetch(`/api/signal/${code}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'ice', role: 'receiver', data: candidate }),
        });
      }

      // Apply sender's ICE candidates
      const senderIceRes = await fetch(`/api/signal/${code}?type=ice&role=sender`);
      const { candidates } = await senderIceRes.json();
      for (const c of candidates ?? []) {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      }

      // Listen for data channel
      chunksRef.current = [];
      lastTimeRef.current = Date.now();
      lastBytesRef.current = 0;

      pc.ondatachannel = (event) => {
        const channel = event.channel;

        channel.onopen = () => {
          setStatus((s) => ({ ...s, state: 'receiving' }));
        };

        channel.onmessage = (e) => {
          if (typeof e.data === 'string') {
            try {
              const msg = JSON.parse(e.data);
              if (msg.type === 'done') {
                setStatus((s) => ({ ...s, state: 'done', progress: 100 }));
                triggerDownload(
                  chunksRef.current,
                  meta?.fileName ?? 'download',
                  meta?.fileType ?? ''
                );
              }
            } catch { /* not JSON */ }
            return;
          }

          chunksRef.current.push(e.data as ArrayBuffer);
          const received = chunksRef.current.reduce((acc, c) => acc + c.byteLength, 0);
          const total = meta?.fileSize ?? 0;
          const now = Date.now();
          const elapsed = (now - lastTimeRef.current) / 1000;
          const speed = elapsed > 0 ? (received - lastBytesRef.current) / elapsed : 0;
          lastTimeRef.current = now;
          lastBytesRef.current = received;

          setStatus((s) => ({
            ...s,
            bytesReceived: received,
            progress: total > 0 ? Math.round((received / total) * 100) : 0,
            speed,
          }));
        };

        channel.onerror = () => {
          setStatus((s) => ({ ...s, state: 'error', error: 'Transfer failed' }));
        };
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
    chunksRef.current = [];
    setStatus({ state: 'idle', fileName: null, fileSize: 0, fileType: null, progress: 0, bytesReceived: 0, speed: 0, error: null });
  }, [cleanup]);

  return { status, joinRoom, reset };
}
