// ═══════════════════════════════════════════════════════════════
// Netlify Serverless Function: Save Lead
// File: netlify/functions/save-lead.js
//
// Menerima data lead dari chatbot dan menyimpan ke:
// 1. Console log (bisa lihat di Netlify Functions log)
// 2. POST ke webhook eksternal (opsional, misal ke Google Sheets / Firebase / Airtable)
//
// Untuk production, connect ke:
// - Firebase Firestore (recommended, sudah punya)
// - Google Sheets via API (simple & free)
// - Airtable API (visual & free tier)
// - Webhook ke CRM
// ═══════════════════════════════════════════════════════════════

// Optional: External webhook URL (set di Netlify env vars)
const EXTERNAL_WEBHOOK = process.env.LEAD_WEBHOOK_URL || '';
// Optional: Google Sheets webhook (via Apps Script)
const GOOGLE_SHEETS_URL = process.env.GOOGLE_SHEETS_WEBHOOK || '';

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const lead = JSON.parse(event.body);

    // ─── LOG LEAD (always) ───
    console.log('═══════════════════════════════════════');
    console.log('📥 NEW LEAD RECEIVED');
    console.log('═══════════════════════════════════════');
    console.log('Nama:        ', lead.nama || '—');
    console.log('No HP:       ', lead.no_hp || '—');
    console.log('Alamat:      ', lead.alamat || '—');
    console.log('Jenis Mobil: ', lead.jenis_mobil || '—');
    console.log('Tahun:       ', lead.tahun_kendaraan || '—');
    console.log('Tujuan:      ', lead.tujuan || '—');
    console.log('Intent:      ', lead.intent || '—');
    console.log('Score:       ', lead.score || '—');
    console.log('Summary:     ', lead.summary || '—');
    console.log('Company:     ', lead.company || '—');
    console.log('Source:       ', lead.source || '—');
    console.log('Page URL:    ', lead.page_url || '—');
    console.log('Domain:      ', lead.page_domain || '—');
    console.log('Channel ID:  ', lead.channelId || '—');
    console.log('Timestamp:   ', lead.timestamp || new Date().toISOString());
    console.log('Chat msgs:   ', (lead.chat_history || []).length, 'messages');
    console.log('═══════════════════════════════════════');

    // ─── FORWARD TO EXTERNAL WEBHOOK (if configured) ───
    const forwardResults = [];

    if (EXTERNAL_WEBHOOK) {
      try {
        const res = await fetch(EXTERNAL_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead),
        });
        forwardResults.push({ target: 'webhook', status: res.status });
      } catch (e) {
        forwardResults.push({ target: 'webhook', error: e.message });
      }
    }

    // ─── FORWARD TO GOOGLE SHEETS (if configured) ───
    if (GOOGLE_SHEETS_URL) {
      try {
        const res = await fetch(GOOGLE_SHEETS_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: lead.nama || '',
            no_hp: lead.no_hp || '',
            alamat: lead.alamat || '',
            jenis_mobil: lead.jenis_mobil || '',
            tahun_kendaraan: lead.tahun_kendaraan || '',
            tujuan: lead.tujuan || '',
            intent: lead.intent || '',
            score: lead.score || '',
            company: lead.company || '',
            source: lead.source || '',
            page_url: lead.page_url || '',
            timestamp: lead.timestamp || new Date().toISOString(),
          }),
        });
        forwardResults.push({ target: 'google_sheets', status: res.status });
      } catch (e) {
        forwardResults.push({ target: 'google_sheets', error: e.message });
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Lead saved',
        forwarded: forwardResults,
      }),
    };

  } catch (error) {
    console.error('Save lead error:', error);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};
