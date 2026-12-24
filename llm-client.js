/* Shared client for MalPDF DeepDetection ONNX API v1 & hosted 9Router sidecar */
(function () {
  'use strict';

  const ENDPOINT = 'https://drstone113-malpdfdetection.hf.space';

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function checkHealth() {
    try {
      const res = await fetchWithTimeout(`${ENDPOINT}/api/health`, { method: 'GET' }, 10000);
      if (!res.ok) return { ok: false, status: res.status, routerReady: false, onnxReady: false };
      const data = await res.json();
      const sc = data.router_sidecar || {};
      return {
        ok: true,
        status: res.status,
        onnxReady: data.status === 'healthy' && Boolean(data.weights_loaded),
        routerReady: Boolean(sc.enabled && sc.routing_enabled && sc.ready),
        model: data.model || 'PDF-TransGraph v4.2',
        raw: data
      };
    } catch (err) {
      return { ok: false, status: 0, routerReady: false, onnxReady: false, error: String(err && err.message || err) };
    }
  }

  async function ask({ app = 'portfolio', message, context = {}, lang = 'vi', fallbackFn = null, timeoutMs = 20000 }) {
    const cleaned = String(message || '').trim();
    if (!cleaned) {
      return { ok: false, answer: 'Please enter a message.', live: false, provider: 'none' };
    }
    try {
      const res = await fetchWithTimeout(
        `${ENDPOINT}/api/v1/llm/chat`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ app, message: cleaned, context, lang })
        },
        timeoutMs
      );
      if (res.ok) {
        const data = await res.json();
        return {
          ok: true,
          live: true,
          provider: data.provider || '9router',
          model: data.model || 'malpdf-default',
          answer: String(data.answer || '').trim()
        };
      }
      const errBody = await res.json().catch(() => ({}));
      const reason = errBody.detail || `HTTP ${res.status}`;
      if (typeof fallbackFn === 'function') {
        return {
          ok: true,
          live: false,
          provider: 'local-fallback',
          model: 'deterministic-fallback',
          reason,
          answer: fallbackFn(cleaned, context, lang)
        };
      }
      return { ok: false, live: false, provider: '9router', reason, answer: '' };
    } catch (err) {
      const reason = err && err.name === 'AbortError' ? 'timeout' : String(err && err.message || 'network_error');
      if (typeof fallbackFn === 'function') {
        return {
          ok: true,
          live: false,
          provider: 'local-fallback',
          model: 'deterministic-fallback',
          reason,
          answer: fallbackFn(cleaned, context, lang)
        };
      }
      return { ok: false, live: false, provider: '9router', reason, answer: '' };
    }
  }

  async function scanPdfBytes(bytes, filename = 'sample.pdf', { explain = true, timeoutMs = 30000 } = {}) {
    const blob = bytes instanceof Blob ? bytes : new Blob([bytes], { type: 'application/pdf' });
    const form = new FormData();
    form.append('file', blob, filename);
    const res = await fetchWithTimeout(
      `${ENDPOINT}/api/v1/scan?explain=${explain ? 'true' : 'false'}`,
      { method: 'POST', body: form },
      timeoutMs
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || `Scan failed (HTTP ${res.status})`);
    }
    return data;
  }

  async function disarmPdfBytes(bytes, filename = 'sample.pdf', { mode = 'full', includeBytes = true, timeoutMs = 35000 } = {}) {
    const blob = bytes instanceof Blob ? bytes : new Blob([bytes], { type: 'application/pdf' });
    const form = new FormData();
    form.append('file', blob, filename);
    const res = await fetchWithTimeout(
      `${ENDPOINT}/api/v1/disarm?mode=${encodeURIComponent(mode)}&response_format=json&include_bytes=${includeBytes ? 'true' : 'false'}`,
      { method: 'POST', body: form },
      timeoutMs
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.detail || `Disarm failed (HTTP ${res.status})`);
      err.payload = data;
      throw err;
    }
    return data;
  }

  function buildPdfFromObjects(objects) {
    const encoder = new TextEncoder();
    const parts = ['%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'];
    const offsets = [0];
    let byteOffset = encoder.encode(parts[0]).length;

    objects.forEach((body, idx) => {
      const chunk = `${idx + 1} 0 obj\n${body}\nendobj\n`;
      offsets.push(byteOffset);
      parts.push(chunk);
      byteOffset += encoder.encode(chunk).length;
    });

    const xrefStart = byteOffset;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    parts.push(xref);
    return encoder.encode(parts.join(''));
  }

  function buildSamplePdf(kind) {
    if (kind === 'js_openaction') {
      const js = 'app.alert("Suspicious OpenAction JavaScript payload demo");';
      const stream = 'BT /F1 14 Tf 54 700 Td (Invoice #8841 - Review Required) Tj 0 -24 Td (Active /OpenAction + /JS trigger sample for safe CDR testing.) Tj ET';
      const bytes = buildPdfFromObjects([
        '<< /Type /Catalog /Pages 2 0 R /OpenAction 5 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 6 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        `<< /S /JavaScript /JS (${js}) >>`,
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
      ]);
      return { filename: 'active_openaction_js_sample.pdf', bytes };
    }
    if (kind === 'uri_lure') {
      const stream = 'BT /F1 14 Tf 54 700 Td (Account Verification Notice) Tj 0 -24 Td (Contains suspicious external /URI action for demonstration.) Tj ET';
      const bytes = buildPdfFromObjects([
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Annots [5 0 R] /Contents 6 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        '<< /Type /Annot /Subtype /Link /Rect [54 640 360 690] /Border [0 0 0] /A << /S /URI /URI (http://secure-login-verify-account.example.invalid/auth?token=demo) >> >>',
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
      ]);
      return { filename: 'phishing_uri_lure_sample.pdf', bytes };
    }
    const stream = 'BT /F1 14 Tf 54 700 Td (Can Tho University - Thesis B2205987) Tj 0 -24 Td (Clean single-page sample PDF for PDF-TransGraph v4.2 live scan.) Tj ET';
    const bytes = buildPdfFromObjects([
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    ]);
    return { filename: 'clean_thesis_abstract.pdf', bytes };
  }

  function base64ToBlob(b64, mimeType = 'application/pdf') {
    const bin = window.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return new Blob([out], { type: mimeType });
  }

  window.MalPDF9Router = Object.freeze({
    ENDPOINT,
    checkHealth,
    ask,
    scanPdfBytes,
    disarmPdfBytes,
    buildSamplePdf,
    base64ToBlob
  });
})();
