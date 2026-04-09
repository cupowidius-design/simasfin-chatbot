// ═══════════════════════════════════════════════════════════════
// Netlify Serverless Function: Chat Proxy (Groq + Llama 3)
// File: netlify/functions/chat.js
//
// Groq API: FREE tier — 30 RPM, 14,400 requests/day
// Model: llama-3.3-70b-versatile (powerful & fast)
// ═══════════════════════════════════════════════════════════════

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const KNOWLEDGE_BASE = `
PRODUK UTAMA: Dana Tunai Jaminan BPKB Mobil
- Pencairan: 1-3 hari kerja
- Bunga: mulai 0.9%/bulan flat rate
- Tenor: 12-60 bulan (1-5 tahun)
- Mobil: pribadi & komersial, usia maks 15 tahun

PRODUK LAIN:
- Kredit Mobil Baru (DP mulai 20%, tenor 1-5 tahun)
- Kredit Mobil Bekas (DP mulai 25%, usia maks 10 tahun)
- Refinancing (tukar ke tenor/cicilan lebih ringan)
- Take Over (pindah dari leasing lain, benefit lebih baik)

SYARAT: WNI 21-55 thn, BPKB atas nama sendiri, KTP, KK, slip gaji 3 bulan, foto kendaraan.
PROSES: Konsultasi → Survey → Analisa (1-2 hari) → Kontrak → Pencairan.
AREA: Seluruh Indonesia — Jabodetabek, Bandung, Surabaya, Semarang, Medan, Makassar, dll.

FAQ:
- Approval 1-2 hari kerja setelah dokumen lengkap
- BPKB harus atas nama sendiri
- Mobil Jepang & Eropa diterima
- Bisa ajukan online
`.trim();

function buildSystemPrompt(company, persona) {
  return `Anda AI Sales Assistant ${company} / SimasFin. Persona: ${persona || 'Friendly'}.

KNOWLEDGE BASE:
${KNOWLEDGE_BASE}

TUGAS:
1. Jawab Bahasa Indonesia natural, ramah, ringkas (maks 2-3 paragraf)
2. Deteksi intent: Dana Tunai / Simulasi / Tanya Syarat / Tanya Bunga / Kredit Baru / Bekas / Take Over / Refinancing
3. Kumpulkan data BERTAHAP: Nama, No HP, Alamat, Jenis Mobil, Tahun Kendaraan, Tujuan
4. Tawarkan produk yang sesuai
5. Beri lead score: hot (siap closing), warm (tertarik), cold (baru tanya)
6. Emoji secukupnya 😊

Di AKHIR respons (hidden dari user):
[AI_DATA: {"nama":"","no_hp":"","alamat":"","jenis_mobil":"","tahun_kendaraan":"","tujuan":"","intent":"","score":"","summary":""}]
Hanya isi field yang sudah dikonfirmasi.`;
}

exports.handler = async (event) => {
  // CORS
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
    const body = JSON.parse(event.body);
    const { messages, company, persona } = body;

    if (!messages || !Array.isArray(messages)) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Messages required' }) };
    }

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: buildSystemPrompt(company || 'SimasFin', persona) },
          ...messages.slice(-16), // Keep last 16 messages for context
        ],
        max_tokens: 1024,
        temperature: 0.7,
        top_p: 0.9,
      }),
    });

    const data = await response.json();

    if (data.error) {
      console.error('Groq API error:', data.error);
      return {
        statusCode: 200, headers,
        body: JSON.stringify({ reply: 'Maaf, terjadi gangguan. Silakan coba lagi. 🙏' }),
      };
    }

    const reply = data.choices?.[0]?.message?.content || 'Maaf, terjadi gangguan.';

    return {
      statusCode: 200, headers,
      body: JSON.stringify({
        reply,
        model: data.model,
        usage: data.usage,
      }),
    };

  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 200, headers,
      body: JSON.stringify({ reply: 'Maaf, koneksi terganggu. Silakan coba lagi. 🙏' }),
    };
  }
};
