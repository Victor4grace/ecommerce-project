
import express from 'express';
import { CartItem } from '../models/CartItem.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const cartItems = await CartItem.find({
      userId: req.user.userId
    });

    let totalItems = 0;
    let productCostCents = 0;
    let shippingCostCents = 0;

    for (const item of cartItems) {
      const product = await Product.findOne({
        id: item.productId
      });

      const deliveryOption = await DeliveryOption.findOne({
        id: item.deliveryOptionId
      });

      if (!product || !deliveryOption) {
        return res.status(400).json({
          error: 'A product or delivery option in your cart is invalid.'
        });
      }

      totalItems += item.quantity;
      productCostCents += product.priceCents * item.quantity;
      shippingCostCents += deliveryOption.priceCents;
    }

    const totalCostBeforeTaxCents =
      productCostCents + shippingCostCents;

    const taxCents = Math.round(
      totalCostBeforeTaxCents * 0.1
    );

    const totalCostCents =
      totalCostBeforeTaxCents + taxCents;

    res.json({
      totalItems,
      productCostCents,
      shippingCostCents,
      totalCostBeforeTaxCents,
      taxCents,
      totalCostCents
    });
  } catch (error) {
    console.error('Payment summary error:', error);

    res.status(500).json({
      error: 'Unable to calculate payment summary.'
    });
  }
});

export default router;
