const endpoint = 'https://api.weather.gov/stations/KBOS/observations/latest';
const maxAge = 2 * 60 * 60 * 1000;

// Prefer active precipitation over simultaneous mist or cloud reports.
function classify(p) {
  const weather = Array.isArray(p.presentWeather) ? p.presentWeather : [];
  const layers = Array.isArray(p.cloudLayers) ? p.cloudLayers : [];
  const report = [p.textDescription, ...weather.map(w => w?.weather), ...layers.map(l => l?.amount)]
    .join(' ').replaceAll('_', ' ').toLowerCase();
  if (/thunder|squall|funnel cloud/.test(report)) return 'storm';
  if (/snow|flurr|sleet|ice pellets|ice crystals/.test(report)) return 'snow';
  if (/rain|drizzle|shower|hail/.test(report)) return 'rain';
  if (/fog|mist|haz[ey]|smoke|\bvv\b/.test(report)) return 'fog';
  if (/overcast|mostly cloudy|\b(bkn|ovc)\b/.test(report)) return 'cloudy';
  if (/partly|few|scattered|\bsct\b|mostly (sunny|clear)/.test(report)) return 'partly';
  if (/cloudy/.test(report)) return 'cloudy';
  if (/sunny|clear|fair|\b(clr|skc|nsc|ncd)\b/.test(report)) return 'clear';
  return null;
}

export default async function boston(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  try {
    const response = await fetch(endpoint, {
      headers: { 'User-Agent': 'HaejunStudy/1.0 (https://www.haejunjung.com/)', Accept: 'application/geo+json' },
      signal: AbortSignal.timeout(4500),
    });
    if (response.ok) {
      const p = (await response.json())?.properties;
      const observedAt = Date.parse(p?.timestamp);
      const age = Date.now() - observedAt;
      const condition = p && classify(p);
      if (condition && age >= -60000 && age < maxAge) {
        const seconds = Math.min(600, Math.floor((maxAge - age) / 1000));
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + seconds);
        return res.status(200).json({ observedAt, condition });
      }
    }
  } catch {
    // A timeout, network failure or malformed observation leaves local daylight active.
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(503).json({ error: 'Weather unavailable' });
}
