// Vercel serverless function. The Pollinations key lives ONLY here (environment variable).
const styles = require('../public/styles.json');

const VIEWS = {
  front: null,
  back: 'from directly behind, showing the back of the head',
  left: 'from the left side, in profile',
  right: 'from the right side, in profile',
  top: 'from directly above, looking down at the top of the head',
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const KEY = process.env.POLLINATIONS_API_KEY;
  if (!KEY) return res.status(500).json({ error: 'Server is missing POLLINATIONS_API_KEY.' });

  const { image, gender, mode, hair, beard, view } = req.body || {};
  if (typeof image !== 'string' || !image.startsWith('data:image/') || image.length > 4000000)
    return res.status(400).json({ error: 'Please send a smaller photo.' });
  if (!['m', 'f'].includes(gender) || !(view in VIEWS)) return res.status(400).json({ error: 'Bad request.' });

  // Prompts are built here from known style names, so the key can't be used as a free-for-all proxy.
  const parts = [];
  const useHair = mode !== 'beard';
  const useBeard = gender === 'm' && mode !== 'hair';
  if (useHair) {
    const h = styles.hair[gender].find((x) => x.n === hair);
    if (!h) return res.status(400).json({ error: 'Unknown hairstyle.' });
    parts.push(`the "${h.n}" hairstyle (${h.d})`);
  }
  if (useBeard) {
    const b = styles.beard.find((x) => x.n === beard);
    if (!b) return res.status(400).json({ error: 'Unknown beard style.' });
    parts.push(`the "${b.n}" facial hair style (${b.d})`);
  }
  if (!parts.length) return res.status(400).json({ error: 'Pick a style.' });

  const who = gender === 'm' ? 'man' : 'woman';
  const txt = parts.join(' and ');
  const same = 'Keep the same person, face, skin tone, clothing, lighting and background. Keep the original hair colour and natural hair texture. Photorealistic, natural, high detail.';
  const prompt = view === 'front'
    ? `Edit this photo of a ${who}: change only the hair and facial hair so they have ${txt}. ${mode === 'beard' ? 'Keep the existing hairstyle unchanged.' : ''} ${same}`
    : `Show this same ${who} ${VIEWS[view]}, with exactly the same ${txt}, same hair colour and clothing, plain background. Photorealistic.`;

  try {
    const r = await fetch('https://gen.pollinations.ai/v1/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: process.env.POLLINATIONS_MODEL || 'klein',
        prompt, image, size: '1024x1024', response_format: 'b64_json',
      }),
    });
    const t = await r.text();
    let j; try { j = JSON.parse(t); } catch { return res.status(502).json({ error: `Image service said: ${t.slice(0, 200)}` }); }
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || j.message || `Image service error ${r.status}` });
    const d = j.data && j.data[0];
    if (!d) return res.status(502).json({ error: 'No image returned.' });
    if (d.b64_json) return res.status(200).json({ image: 'data:image/png;base64,' + d.b64_json });
    const buf = Buffer.from(await (await fetch(d.url)).arrayBuffer());
    return res.status(200).json({ image: 'data:image/png;base64,' + buf.toString('base64') });
  } catch (e) {
    return res.status(500).json({ error: 'Could not reach the image service.' });
  }
};
