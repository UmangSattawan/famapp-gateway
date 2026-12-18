/**
 * Parses incoming Android notification text from FamApp (FamPay) or UPI apps.
 * Returns { isCredit, amount, sender, utr } or null if not a valid credit notification.
 */
export function parseFamNotification({ title = '', text = '' }) {
  const combined = `${title} ${text}`.replace(/\s+/g, ' ').trim();
  if (!combined) return null;

  const lower = combined.toLowerCase();

  // Ignore outgoing / failed / request notifications
  const debitKeywords = ['you sent', 'paid to', 'debited', 'failed', 'declined', 'requested', 'requesting'];
  if (debitKeywords.some((kw) => lower.includes(kw))) {
    return null;
  }

  // Must look like an incoming payment
  const creditKeywords = ['received', 'credited', 'sent you', 'paid you', 'added to', 'got ₹', 'got rs'];
  const isCredit = creditKeywords.some((kw) => lower.includes(kw));
  if (!isCredit) {
    return null;
  }

  // Extract amount: ₹100, ₹ 1,250.50, Rs. 500, INR 100
  const amountMatch = combined.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!amountMatch) {
    return null;
  }

  const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  // Extract sender if "from <Name>" is present
  const senderMatch = combined.match(/from\s+([A-Za-z0-9 ._-]{2,40}?)(?:\s+(?:on|via|for|utr|ref)|[.!]|$)/i);
  const sender = senderMatch ? senderMatch[1].trim() : null;

  // Extract UTR / Ref number if present
  const utrMatch = combined.match(/(?:utr|ref(?:\s*no\.?)?)[:\s#-]*([A-Za-z0-9]{8,22})/i);
  const utr = utrMatch ? utrMatch[1].trim() : null;

  return {
    isCredit: true,
    amount: Math.round(amount * 100) / 100,
    sender,
    utr,
    raw: combined,
  };
}
