const express = require('express');
const router = express.Router();

let cachedRates = null;
let lastFetchTime = null;

// @desc    Get real-time exchange rates (Base USD)
// @route   GET /api/currency/rates
// @access  Public
router.get('/rates', async (req, res) => {
  try {
    // Check if we have cached rates from the last 1 hour
    if (cachedRates && lastFetchTime && (Date.now() - lastFetchTime < 3600000)) {
      return res.status(200).json({ success: true, data: cachedRates });
    }

    // Fetch live rates from a public free reliable endpoint
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    const data = await response.json();
    
    if (data && data.rates) {
      cachedRates = data.rates;
      lastFetchTime = Date.now();
      return res.status(200).json({ success: true, data: cachedRates });
    } else {
      throw new Error("Failed to parse currency API");
    }

  } catch (err) {
    console.error("Currency fetch error:", err);
    // Fallback static rates if network disconnected
    const fallbackRates = {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      JPY: 154.20,
      INR: 83.50,
      AUD: 1.55,
      CAD: 1.38
    };
    res.status(200).json({ success: true, data: fallbackRates, warning: 'Used offline fallback rates' });
  }
});

module.exports = router;
