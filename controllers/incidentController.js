// placeholder for incidentController.js
const Incident = require('../models/Incident');
const { analyzeSOS } = require('../services/fastapiClient');
const { sha256 } = require('../utils/hash');
const { anchorHash } = require('../utils/blockchainMock');

exports.createSOS = async (req, res, next) => {
  try {
    const { message, location } = req.body;
    const touristDid = req.user && req.user.did ? req.user.did : req.body.did || 'anonymous';

    // analyze via FastAPI (or heuristics)
    const aiResult = await analyzeSOS(message || '');

    const incident = await Incident.create({
      touristDid,
      incidentType: 'SOS',
      message,
      location,
      riskLevel: aiResult.risk || 'Unknown'
    });

    // create a hash of the incident for anchoring
    const incidentHash = sha256(JSON.stringify({
      id: incident._id,
      touristDid: incident.touristDid,
      createdAt: incident.createdAt
    }));

    // anchor on-chain (mock for prototype)
    const tx = await anchorHash(incidentHash);
    incident.blockchainHash = tx;
    await incident.save();

    res.json({ incident, aiResult, tx });
  } catch (err) { next(err); }
};

exports.listIncidents = async (req, res, next) => {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 }).limit(200);
    res.json(incidents);
  } catch (err) { next(err); }
};
