<div align="center">

![FamApp Gateway Banner](assets/banner.jpg)

# FamApp Payment Gateway

**Lightweight, self-hosted UPI payment verification API gateway for personal FamApp (FamPay) accounts.**  
Verify incoming payments automatically via **Gmail IMAP (Inbox + Spam)** or **Android MacroDroid Notification Webhook**, with an optional **AI fallback parser**.

</div>

---

## Why It's Smart & Unique

- **Unique Session ID (`FAM_XXXXXXXX`) Per Payment:** Every checkout generates a dedicated `FAM_XXXXXXXX` session ID embedded in the UPI `tn` note, with automatic `5m` expiry.
- **Anti-Mismatch Protection:** Matches by `FAM_XXXXXXXX` session ID first, with automatic unique-paise (`+.01`) fallback if two users pay the exact same amount concurrently.
- **Checks BOTH `INBOX` & `[Gmail]/Spam`:** Polls **both** your Gmail `INBOX` and `[Gmail]/Spam` folders every few seconds — so even if payment alerts land in Spam, nothing is ever missed.
- **Late Payment Recovery:** If someone accidentally pays on a recently expired session, it still recovers and marks it `PAID`.
- **Dual Verification:**
  1. **Gmail IMAP Poller** — Polls `INBOX` + `[Gmail]/Spam` using a Google App Password.
  2. **Android Webhook** — Instant `POST` from MacroDroid / Tasker when a FamApp notification arrives.
- **AI Fallback Parser:** Uses `freemodel.in` (`claude-haiku-5.5` -> `gpt-6-luna` -> `glm-5.3-flash`) only when regex fails on unusual message formats.
- **Instant Cancel:** `POST /api/orders/:orderId/cancel` permanently cancels a session.

---

## What You Need

1. **Node.js 18+** & **pnpm**
2. **Your FamApp UPI ID** (e.g. `yourname@fam`)
3. **Gmail ID + 16-digit Google App Password** (for IMAP email polling) — *or* **MacroDroid** on Android
4. *(Optional)* **freemodel.in API Key** for AI fallback parsing

---

## Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/UmangSattawan/famapp-gateway.git
cd famapp-gateway
pnpm install
```

### 2. Configure `.env`
Copy `.env.example` to `.env` and fill in your details:
```bash
cp .env.example .env
```

```env
PORT=3000
API_KEY=change-this-to-a-strong-secret-key
UPI_ID=yourname@fam
MERCHANT_NAME=YourStore
ORDER_EXPIRY_MINUTES=5

# Gmail IMAP (reads INBOX + [Gmail]/Spam)
GMAIL_USER=yourgmail@gmail.com
GMAIL_APP_PASSWORD=your16digitapppassword
EMAIL_POLL_SECONDS=4

# Optional AI Fallback (freemodel.in)
FREEMODEL_API_KEYS=
FREEMODEL_MODELS=claude-haiku-5.5,gpt-6-luna,glm-5.3-flash,deepseek-v4.1-flash-1017
```

### 3. Start the Server
```bash
pnpm start
```
Your gateway is now running at `http://localhost:3000` (or `https://example.com` when deployed).

---

## API Endpoints

> Replace `https://example.com` with `http://localhost:3000` for local testing.

### 1. Health Check
`GET https://example.com/health`

### 2. Create Payment Session
`POST https://example.com/api/orders`  
**Headers:** `x-api-key: <API_KEY>`  
**Body:**
```json
{
  "amount": 100,
  "uniquePaise": true,
  "deviceId": "DEV_12345"
}
```
Returns `orderId` (`FAM_XXXXXXXX`), `amount`, `upiLink`, and `expiresAt`.

### 3. Check Payment Status
`GET https://example.com/api/orders/:orderId`  
Returns `status` (`PENDING` | `PAID` | `CANCELLED` | `EXPIRED`), `paid` (`true`/`false`), and `transactionId`.

### 4. Cancel Payment Session
`POST https://example.com/api/orders/:orderId/cancel`  
Permanently marks the session as `CANCELLED`.

### 5. Android Notification Webhook (MacroDroid)
`POST https://example.com/api/webhook/notification`  
**Headers:** `x-api-key: <API_KEY>`  
**Body:**
```json
{
  "title": "{not_title}",
  "text": "{notification}",
  "packageName": "com.fampay.in"
}
```

---

## Donate / Support

If this project helped you, feel free to send a chai/treat via UPI:
- **UPI ID:** `notumang@fam`
- **Quick UPI Link:** `upi://pay?pa=notumang@fam&pn=Umang&cu=INR`
