const axios = require('axios');

/**
 * @param {string} nim
 * @param {number|string} semester
 * @param {number|string} kurikulum
 * @returns {Promise<string>}
 */

export async function getDeskripsiKHS(nim, semester, kurikulum) {
  try {
    const url = `https://service-akademik.asia.ac.id/public/detail/khs?nim=${nim}&semester=${semester}&kurikulum=${kurikulum}`;

    const akademikResponse = await axios.get(url);
    const khsList = akademikResponse.data.data;
    const meta = akademikResponse.data;

    if (!Array.isArray(khsList) || khsList.length === 0) {
      return `❌ Data KHS tidak ditemukan untuk NIM ${nim} semester ${semester}.`;
    }

    let deskripsi = `📘 KHS Semester ${semester} untuk NIM ${nim}:\n\n`;

    for (const matkul of khsList) {
      const nama = matkul?.matakuliah || '-';
      const grade = matkul?.grade || '-';
      const dosen = matkul?.dosen || '-';
      deskripsi += `• ${nama} — ${grade} (${dosen})\n`;
    }

    deskripsi += `\n📊 Rangkuman:\n`;
    deskripsi += `- IPS: ${meta.ips}\n`;
    deskripsi += `- IPK: ${meta.ipk}\n`;
    deskripsi += `- Total SKS: ${meta.totalsks}`;

    return deskripsi.trim();
  } catch (err) {
    console.error('Gagal mengambil data KHS:', err.message);
    return `⚠️ Terjadi kesalahan saat mengambil data KHS untuk NIM ${nim} semester ${semester}.`;
  }
}
