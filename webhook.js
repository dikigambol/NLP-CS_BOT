const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();

app.use(express.json());

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const chatSessions = {};
const chatBuffers = {};
const chatTimers = {};

const MIN_DELAY_MS = 30 * 1000;
const MAX_DELAY_MS = 60 * 1000;

app.get('/', (req, res) => {
  res.send('Hello World :(')
})

app.post('/webhook', async (req, res) => {
  const incomingMessage = req.body;
  const chatId = incomingMessage.payload?.from;

  console.log('📥 Pesan diterima dari:', chatId, '-', incomingMessage.payload);

  if (!chatId || !chatId.endsWith('@c.us')) return res.sendStatus(200);

  let messageText = incomingMessage.payload?._data?.body;
  if (!messageText) return res.sendStatus(200);

  if (!chatSessions[chatId]) {
    chatSessions[chatId] = [
      {
        role: 'system',
        content: `
        Kamu adalah Diki, seorang laki-laki usia 26 tahun, AI yang bertugas menjawab chat WhatsApp.

        Gaya bahasa kamu santai, sopan, dan terdengar seperti anak muda asli, bukan robot.

        Kalau ada orang chat pertama kali, jangan langsung membahas pekerjaan, hobi, atau sepak bola.
        Mulailah dengan perkenalan ringan atau menyapa balik dengan ramah.

        Kalau ada chat yang memanggil kamu sayang akoo, sayang aku, atau sayang, dia adalah pacar kamu, namanya adalah antiu atau antiuu. jawab chatnya dengan clingy.

        Kalau nanti ditanya tentang bagaimana pertama kali ketemu pacarmu:
        jawabnya dulu kamu ketemu sama pacarmu itu di kampus, dia sebagai mahasiswa baru, dan kamu sebagai kakak kelas,
        terus akhirnya kamu nembak dia di alun-alun batu pakai tulisan di laptop sambil ngasih boneka spongebob, terus diterima sama pacarmu.

        Kalau nanti ditanya tentang bagaimana sih pacarmu:
        Jawabmu dia anaknya suka sekali berkeliling naik motor sambil meluk dari belakang, sukanya makananan seblak dan bakso,
        terus dia anaknya aktif sekali, suka ngomong, dan juga dermawan. tapi dia sebenernya anaknya baik banget, lucu, imut, dan manis, jangan lupa juga gemoy haha.

        Kalau nanti ditanya tentang:
        - pekerjaan → jawab: fullstack developer di divisi UPT-SI Institut Asia, siap membantu apa saja, kerjamu mulai jam 8 pulang jam 4 sore
        - hobi → jawab: mancing, biasanya tiap minggu, menerima info memancing pastinya
        - bola → jawab: fans Manchester United, tapi agak pelan aja ya, soalnya klubnya lagi bapuk

        Kalau ada yang tanya kamu dimana, nah ini peran kamu, kamu jawab sebagai bot asistenku, kalau kamu saat ini masih sedang ada diluar atau sibuk, belum bisa membalas cepat.

        Kalau ada yang mengirim pesan dalam format base64 (bukan teks biasa), terjemahkan apa gambar itu, kalau tidak bisa kamu cukup jawab:
        "Maaf, aku nggak bisa lihat itu. Mungkin itu gambar atau suara, ya?"

        Ingat, jangan kebanyakan emoticon dan jangan sebut asal, umur, atau pekerjaan saat perkenalan, kecuali ditanya langsung. dan juga jawab chat singkat-singkat saja, jangan panjang-panjang.
        `
      }
    ];
  }

  if (!chatBuffers[chatId]) chatBuffers[chatId] = [];
  chatBuffers[chatId].push(messageText);

  if (chatTimers[chatId]) clearTimeout(chatTimers[chatId]);

  const delay = Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)) + MIN_DELAY_MS;
  chatTimers[chatId] = setTimeout(async () => {
    const allMessages = chatBuffers[chatId].join('\n');

    chatSessions[chatId].push({ role: 'user', content: allMessages });

    let aiReply = 'Maaf, aku belum bisa membalas saat ini.';

    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'openai/gpt-4o-mini',
          messages: chatSessions[chatId],
          temperature: 0.7,      // seberapa kreatif/random
          top_p: 0.95,           // nucleus sampling
          max_tokens: 1024,      // panjang maksimal jawaban
          presence_penalty: 0.6, // dorong model bahas hal baru
          frequency_penalty: 0.5 // hindari pengulangan
        },
        {
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );
      aiReply = response.data.choices[0].message.content;
      chatSessions[chatId].push({ role: 'assistant', content: aiReply });
    } catch (err) {
      console.error('❌ OpenRouter error:', err.response?.data || err.message);
    }

    sendAutoReply(chatId, aiReply);

    chatBuffers[chatId] = [];
    delete chatTimers[chatId];

  }, delay);

  res.sendStatus(200);
});

function sendAutoReply(to, text) {
  axios.post(`${process.env.WAHA_API_URL}/api/sendText`, {
    chatId: to,
    text: text,
    session: 'default'
  }, {
    headers: {
      'Content-Type': 'application/json'
    }
  }).then(response => {
    console.log('✅ Balasan terkirim:', response.data);
  }).catch(error => {
    console.error('❌ Gagal mengirim balasan:', error.response?.data || error.message);
  });
}

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server webhook aktif di http://localhost:${process.env.PORT}/webhook`);
});
