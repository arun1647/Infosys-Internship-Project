const express = require('express');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const { protect } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Setup Multer for parsing multipart/form-data images
const upload = multer({ 
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// @desc    Scan receipt image via OCR and extract data
// @route   POST /api/ocr/scan
// @access  Private
router.post('/scan', protect, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload an image file.' });
    }

    const imagePath = path.join(__dirname, '../../', req.file.path);

    // Run Tesseract OCR engine
    const { data: { text } } = await Tesseract.recognize(imagePath, 'eng');
    
    // Clean up temporary image file after OCR is complete
    fs.unlinkSync(imagePath);

    // AI/Regex extraction logic to find 'Total' and 'Date'
    // This looks for "Total", "Amount", or similar, followed by a dollar value
    let extractedAmount = null;
    const amountRegex = /(?:total|amount|due|balance)[\s:$-]*([0-9]+[.,][0-9]{2})/i;
    const amountMatch = text.match(amountRegex);
    
    if (amountMatch && amountMatch[1]) {
      extractedAmount = parseFloat(amountMatch[1].replace(',', '.'));
    } else {
      // Fallback: Just try to find the biggest currency string in the document
      const anyPriceRegex = /\$([0-9]+[.,][0-9]{2})/g;
      const prices = [...text.matchAll(anyPriceRegex)].map(m => parseFloat(m[1].replace(',', '.')));
      if (prices.length > 0) {
        extractedAmount = Math.max(...prices);
      }
    }

    // Try finding date mm/dd/yyyy or yyyy-mm-dd
    let extractedDate = null;
    const dateRegex = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/;
    const dateMatch = text.match(dateRegex);
    if (dateMatch && dateMatch[1]) {
      extractedDate = dateMatch[1];
    }

    // Categorization logic based on keywords
    const lowerText = text.toLowerCase();
    let suggestedCategory = 'Others';
    if (lowerText.includes('restaurant') || lowerText.includes('cafe') || lowerText.includes('food') || lowerText.includes('grocery')) {
      suggestedCategory = 'Food';
    } else if (lowerText.includes('uber') || lowerText.includes('taxi') || lowerText.includes('gas') || lowerText.includes('station')) {
      suggestedCategory = 'Travel';
    } else if (lowerText.includes('walmart') || lowerText.includes('target') || lowerText.includes('store') || lowerText.includes('mall')) {
      suggestedCategory = 'Shopping';
    }

    res.status(200).json({
      success: true,
      data: {
        rawText: text.substring(0, 500) + '...', // Cap log to prevent overload
        extractedAmount: extractedAmount,
        extractedDate: extractedDate || new Date().toISOString().split('T')[0],
        suggestedCategory: suggestedCategory
      }
    });

  } catch (err) {
    res.status(500).json({ success: false, error: 'OCR Processing failed: ' + err.message });
  }
});

module.exports = router;
