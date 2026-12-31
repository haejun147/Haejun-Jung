// Modelled conditions for central Seoul. https://open-meteo.com/en/docs
const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780'
  + '&current=temperature_2m,weather_code,cloud_cover&timeformat=unixtime&temperature_unit=celsius';
const maxAge = 45 * 60 * 1000;

// Collapse Open-Meteo's WMO codes into the café's six lighting and weather scenes.
function classify(code) {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  if ([95, 96, 97, 99].includes(code)) return 'storm';
  return null;
}

export default async function seoul(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  try {
    const response = await fetch(endpoint, {
      headers: { 'User-Agent': 'HaejunStudy/1.0 (https://www.haejunjung.com/)', Accept: 'application/json' },
      signal: AbortSignal.timeout(4500),
    });
    if (response.ok) {
      const { current, current_units: units } = await response.json();
      const { time, weather_code, temperature_2m: temperature, cloud_cover: cover } = current;
      const condition = classify(weather_code);
      const timestamp = time * 1000;
      const age = Date.now() - timestamp;
      if (condition && units?.time === 'unixtime' && units.temperature_2m === '°C' && units.cloud_cover === '%'
        && Number.isInteger(time) && age >= -60000 && age < maxAge
        && Number.isFinite(temperature) && Math.abs(temperature) <= 60
        && Number.isFinite(cover) && cover >= 0 && cover <= 100) {
        const seconds = Math.min(600, Math.floor((maxAge - age) / 1000));
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=' + seconds);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.method === 'HEAD') return res.status(200).end();
        return res.status(200).json({ condition, cloud: cover / 100, temperature, observedAt: new Date(timestamp).toISOString() });
      }
    }
  } catch {
    // Stay on the café's local fallback if data is missing or the upstream is offline.
  }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'HEAD') return res.status(503).end();
  return res.status(503).json({ error: 'Weather unavailable' });
}
