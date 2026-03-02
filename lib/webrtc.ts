/** WebRTC utilities for file transfer */

export const STUN_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export const CHUNK_SIZE = 64 * 1024; // 64 KB chunks

export function createPeerConnection(): RTCPeerConnection {
  return new RTCPeerConnection(STUN_SERVERS);
}

export async function sendFileInChunks(
  channel: RTCDataChannel,
  file: File,
  onProgress: (sent: number, total: number) => void
): Promise<void> {
  const total = file.size;
  let offset = 0;

  const sendChunk = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (offset >= total) {
        channel.send(JSON.stringify({ type: 'done' }));
        resolve();
        return;
      }

      const slice = file.slice(offset, offset + CHUNK_SIZE);
      const reader = new FileReader();

      reader.onload = () => {
        if (channel.readyState !== 'open') {
          reject(new Error('Channel closed'));
          return;
        }
        // Wait for buffer to drain if needed
        const waitForBuffer = () => {
          if (channel.bufferedAmount > CHUNK_SIZE * 4) {
            setTimeout(waitForBuffer, 50);
          } else {
            channel.send(reader.result as ArrayBuffer);
            offset += CHUNK_SIZE;
            onProgress(Math.min(offset, total), total);
            resolve();
          }
        };
        waitForBuffer();
      };

      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(slice);
    });

  while (offset < total) {
    await sendChunk();
  }
}

export function triggerDownload(chunks: ArrayBuffer[], fileName: string, fileType: string): void {
  const blob = new Blob(chunks, { type: fileType || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
