
import express from 'express';
import { DeliveryOption } from '../models/DeliveryOption.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const expand = req.query.expand;

    const deliveryOptions = await DeliveryOption.find().sort({
      createdAt: 1
    });

    let response = deliveryOptions;

    if (expand === 'estimatedDeliveryTime') {
      response = deliveryOptions.map(option => ({
        ...option.toObject(),
        estimatedDeliveryTimeMs:
          Date.now() + option.deliveryDays * 24 * 60 * 60 * 1000
      }));
    }

    res.json(response);
  } catch (error) {
    console.error('Delivery options error:', error);

    res.status(500).json({
      error: 'Unable to retrieve delivery options.'
    });
  }
});

export default router;
