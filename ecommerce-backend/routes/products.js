
import express from 'express';
import { Product } from '../models/Product.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const search = req.query.search;

    let products;

    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );

      products = await Product.find({
        $or: [
          { name: searchRegex },
          { keywords: searchRegex }
        ]
      }).sort({ createdAt: 1 });
    } else {
      products = await Product.find().sort({ createdAt: 1 });
    }

    res.json(products);
  } catch (error) {
    console.error('Products error:', error);

    res.status(500).json({
      error: 'Unable to retrieve products.'
    });
  }
});

export default router;
