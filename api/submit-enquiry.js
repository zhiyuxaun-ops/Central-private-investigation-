// Vercel serverless function: email payment submissions and receipt attachments via Resend.
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 256 * 1024;
const RECIPIENT = "centralprivateinvestigation0@gmail.com";
const ALLOWED_PLANS = new Set(["99.90", "100", "500", "1000", "2000", "5000", "10000"]);
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "application/pdf"]);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > MAX_REQUEST_BYTES) {
        reject(new Error("Request is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function parseMultipart(buffer, contentType) {
  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || "");
  if (!boundaryMatch) throw new Error("Invalid multipart form.");
  const boundary = Buffer.from("--" + (boundaryMatch[1] || boundaryMatch[2]).trim());
  const delimiter = Buffer.concat([Buffer.from("\r\n"), boundary]);
  const fields = {};
  let file = null;
  let cursor = buffer.indexOf(boundary);
  while (cursor !== -1) {
    cursor += boundary.length;
    if (buffer[cursor] === 45 && buffer[cursor + 1] === 45) break;
    if (buffer[cursor] === 13 && buffer[cursor + 1] === 10) cursor += 2;
    const headerEnd = buffer.indexOf(Buffer.from("\r\n\r\n"), cursor);
    if (headerEnd === -1) break;
    const headers = buffer.subarray(cursor, headerEnd).toString("utf8");
    const next = buffer.indexOf(delimiter, headerEnd + 4);
    if (next === -1) break;
    const value = buffer.subarray(headerEnd + 4, next);
    const name = /name="([^"]+)"/i.exec(headers)?.[1];
    const filename = /filename="([^"]*)"/i.exec(headers)?.[1];
    if (name === "attachment" && filename) {
      const type = /content-type:\s*([^\r\n]+)/i.exec(headers)?.[1]?.trim().toLowerCase() || "application/octet-stream";
      file = { filename: filename.replace(/[\\/]/g, "_").slice(0, 120), type, content: value };
    } else if (name) {
      fields[name] = value.toString("utf8").trim();
    }
    cursor = next + 2;
  }
  return { fields, file };
}

const clean = (value, max = 1000) => String(value || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const escapeHtml = value => clean(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  if (!String(req.headers["content-type"] || "").toLowerCase().includes("multipart/form-data")) {
    return res.status(415).json({ error: "Please submit the form with its receipt attachment." });
  }
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return res.status(503).json({ error: "Email delivery is not configured yet. Please try again later." });
    const body = await readBody(req);
    const { fields, file } = parseMultipart(body, req.headers["content-type"]);
    // Honeypot field: quietly accept bot submissions without sending mail.
    if (clean(fields.website, 200)) return res.status(200).json({ ok: true });
    const plan = clean(fields.plan, 20);
    const name = clean(fields.customerName, 120);
    const email = clean(fields.customerEmail, 254);
    const category = clean(fields.service, 120);\n    const paymentMethod = clean(fields.paymentMethod, 120);
    const txHash = clean(fields.txid, 66);
    const amount = clean(fields.paidAmount, 40);
    const country = clean(fields.country, 100);
    const summary = clean(fields.summary, 1000);
    const orderRef = clean(fields.orderRef, 80);
    if (!ALLOWED_PLANS.has(plan) || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !category || !txHash || !amount) {
      return res.status(400).json({ error: "Please complete all required fields and select a valid plan." });
    }
    if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
      return res.status(400).json({ error: "Enter a valid BNB Smart Chain transaction hash: 0x followed by 64 hexadecimal characters. Do not paste the receiving wallet address." });
    }
    if (!file || !file.content.length || file.content.length > MAX_FILE_BYTES || !ALLOWED_TYPES.has(file.type)) {
      return res.status(400).json({ error: "Attach a PNG, JPG or PDF receipt no larger than 8 MB." });
    }
    const amountNumber = Number(amount);
    if (!Number.isFinite(amountNumber) || amountNumber <= 0 || amountNumber > 100000000) {
      return res.status(400).json({ error: "Enter a valid amount paid." });
    }
    const rows = [
      ["Order reference", orderRef], ["Selected plan (USD)", "$" + Number(plan).toLocaleString("en-US")],
      ["Customer name", name], ["Customer email", email], ["Country", country],
      ["Service category", category], ["Payment method", paymentMethod], ["Transaction hash / ID", txHash],
      ["Amount claimed paid (USDT)", amount], ["Brief enquiry summary", summary],
      ["Receipt filename", file.filename], ["Verification status", "UNVERIFIED — independently verify on-chain before confirming payment."]
    ];
    const htmlRows = rows.map(([k,v]) => "<tr><th align=\"left\" style=\"padding:8px;border-bottom:1px solid #ddd\">" + escapeHtml(k) + "</th><td style=\"padding:8px;border-bottom:1px solid #ddd\">" + escapeHtml(v || "—") + "</td></tr>").join("");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CPI_FROM_EMAIL || "CPI Website <onboarding@resend.dev>",
        to: [RECIPIENT],
        reply_to: email,
        subject: "CPI — Payment proof submission " + (orderRef || ""),
        text: rows.map(([k,v]) => k + ": " + (v || "—")).join("\n"),
        html: "<h2>New CPI payment proof submission</h2><p><strong>Payment is not verified.</strong> Verify the transaction independently before confirming receipt or accepting the case.</p><table style=\"border-collapse:collapse;width:100%\">" + htmlRows + "</table>",
        attachments: [{ filename: file.filename, content: file.content.toString("base64") }]
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend delivery failed:", response.status, result);
      return res.status(502).json({ error: "The email service could not send your submission. Please try again later." });
    }
    return res.status(200).json({ ok: true, message: "Your payment proof was emailed to CPI. This is not payment confirmation; the transaction must still be verified." });
  } catch (error) {
    console.error("CPI submission error:", error);
    return res.status(400).json({ error: "We could not process this submission. Please check the receipt and try again." });
  }
};
