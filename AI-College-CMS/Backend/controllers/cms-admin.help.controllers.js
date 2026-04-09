/**
 * CMS-Admin Help Controller
 * Migrated from CMS-Admin/Backend/controllers/helpController.js
 */

const HelpQuery = require('../models/helpQuery.models');

// ─── GET /api/help ─────────────────────────────────────────────────────────────
exports.getQueries = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const queries = await HelpQuery.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, count: queries.length, data: queries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/help ────────────────────────────────────────────────────────────
exports.createQuery = async (req, res) => {
  try {
    const { collegeName, queryTitle, description } = req.body;

    if (!collegeName || !queryTitle || !description) {
      return res.status(400).json({ success: false, message: 'collegeName, queryTitle, and description are required' });
    }

    const query = await HelpQuery.create({ collegeName, queryTitle, description });
    res.status(201).json({ success: true, data: query });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
