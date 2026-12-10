
import express from 'express';
import { CartItem } from '../models/CartItem.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';

const router = express.Router();

// GET CART ITEMS
router.get('/', async (req, res) => {
  try {
    const expand = req.query.expand;

    let cartItems = await CartItem.find({
      userId: req.user.userId
    }).sort({ createdAt: 1 });

    if (expand === 'product') {
      cartItems = await Promise.all(
        cartItems.map(async (item) => {
          const product = await Product.findOne({
            id: item.productId
          });

          return {
            ...item.toObject(),
            product
          };
        })
      );
    }

    res.json(cartItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to retrieve cart items.' });
  }
});

// ADD TO CART
router.post('/', async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required.' });
    }

    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return res.status(400).json({
        error: 'Quantity must be a whole number between 1 and 10.'
      });
    }

    const product = await Product.findOne({ id: productId });

    if (!product) {
      return res.status(400).json({ error: 'Product not found.' });
    }

    let cartItem = await CartItem.findOne({
      userId: req.user.userId,
      productId
    });

    if (cartItem) {
      if (cartItem.quantity + quantity > 10) {
        return res.status(400).json({
          error: 'Maximum quantity per product is 10.'
        });
      }

      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = await CartItem.create({
        userId: req.user.userId,
        productId,
        quantity,
        deliveryOptionId: '1'
      });
    }

    res.status(201).json(cartItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to add item to cart.' });
  }
});

// UPDATE CART ITEM
router.put('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity, deliveryOptionId } = req.body;

    const cartItem = await CartItem.findOne({
      userId: req.user.userId,
      productId
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }

    if (quantity !== undefined) {
      if (
        typeof quantity !== 'number' ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      ) {
        return res.status(400).json({
          error: 'Quantity must be a whole number between 1 and 10.'
        });
      }

      cartItem.quantity = quantity;
    }

    if (deliveryOptionId !== undefined) {
      const deliveryOption = await DeliveryOption.findOne({
        id: deliveryOptionId
      });

      if (!deliveryOption) {
        return res.status(400).json({
          error: 'Invalid delivery option.'
        });
      }

      cartItem.deliveryOptionId = deliveryOptionId;
    }

    await cartItem.save();
    res.json(cartItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to update cart item.' });
  }
});

// REMOVE FROM CART
router.delete('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const cartItem = await CartItem.findOneAndDelete({
      userId: req.user.userId,
      productId
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to remove cart item.' });
  }
});

export default router;
