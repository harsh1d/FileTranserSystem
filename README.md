# DropSend — P2P File Transfer

Transfer any file directly between browsers using a **6-digit code** or **QR scan**. No server storage, no account needed — pure WebRTC P2P.

## How it works

1. **Sender** visits `/send`, selects a file → gets a 6-digit code + QR code
2. Signaling data (WebRTC offer/answer/ICE) is exchanged via Upstash Redis (expires in 10 min)
3. **Receiver** visits `/receive`, enters the code or scans the QR
4. WebRTC DataChannel opens → file streams directly browser-to-browser
5. Receiver's browser auto-downloads the file

## Deploy to Vercel

### 1. Set up Upstash Redis

1. Go to [Upstash Console](https://console.upstash.com) and create a **Redis** database
2. Copy the **REST URL** and **REST Token**

### 2. Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Import this repository to Vercel
2. Add environment variables:
   - `UPSTASH_REDIS_REST_URL` — from Upstash dashboard
   - `UPSTASH_REDIS_REST_TOKEN` — from Upstash dashboard
   - `NEXT_PUBLIC_APP_URL` — your Vercel deployment URL (e.g. `https://dropsend.vercel.app`)

### 3. Run locally

```bash
cp .env.local.example .env.local
# Fill in your Upstash credentials

npm install
npm run dev
```

## Tech stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** + **Framer Motion** for UI
- **WebRTC DataChannel** for P2P file transfer
- **Upstash Redis** for signaling (ephemeral, 10-min TTL)
- **qrcode.react** for QR generation
- **html5-qrcode** for QR scanning

## Limitations

- Both sender and receiver must be **online simultaneously** (pure P2P)
- NAT traversal uses Google STUN servers; some corporate firewalls may block WebRTC
- Room codes expire after **10 minutes**
