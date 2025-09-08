// placeholder for zoneController.js
const Zone = require('../models/Zone');

function toRad(x) { return x * Math.PI / 180; }
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000; // meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

exports.createZone = async (req, res, next) => {
  try {
    const { name, type, center, radiusMeters } = req.body;
    const z = await Zone.create({ name, type, center, radiusMeters });
    res.json(z);
  } catch (err) { next(err); }
};

exports.listZones = async (req, res, next) => {
  try {
    const zones = await Zone.find({ active: true });
    res.json(zones);
  } catch (err) { next(err); }
};

exports.checkZone = async (req, res, next) => {
  try {
    const { lat, lon } = req.body;
    if (lat == null || lon == null) return res.status(400).json({ message: 'lat/lon required' });

    const zones = await Zone.find({ active: true });
    const breaches = [];
    for (const z of zones) {
      const dist = haversine(lat, lon, z.center.lat, z.center.lon);
      if (dist <= (z.radiusMeters || 100)) {
        breaches.push({ zoneId: z._id, name: z.name, type: z.type, dist });
      }
    }
    res.json({ breaches });
  } catch (err) { next(err); }
};
