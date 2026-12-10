
import express from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';
import { CartItem } from '../models/CartItem.js';

const router = express.Router();

// GET ALL ORDERS BELONGING TO THE LOGGED-IN CUSTOMER
router.get('/', async (req, res) => {
  try {
    const expand = req.query.expand;

    let orders = await Order.find({
      userId: req.user.userId
    }).sort({ orderTimeMs: -1 });

    if (expand === 'products') {
      orders = await Promise.all(
        orders.map(async (order) => {
          const products = await Promise.all(
            order.products.map(async (item) => {
              const productDetails = await Product.findOne({
                id: item.productId
              });

              return {
                ...item,
                product: productDetails
              };
            })
          );

          return {
            ...order.toObject(),
            products
          };
        })
      );
    }

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Unable to retrieve orders.' });
  }
});

// CREATE ORDER FROM CUSTOMER'S CART
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;

    const cartItems = await CartItem.find({ userId });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    let totalCostCents = 0;

    const products = await Promise.all(
      cartItems.map(async (item) => {
        const product = await Product.findOne({
          id: item.productId
        });

        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }

        const deliveryOption = await DeliveryOption.findOne({
          id: item.deliveryOptionId
        });

        if (!deliveryOption) {
          throw new Error(
            `Invalid delivery option: ${item.deliveryOptionId}`
          );
        }

        const productCost = product.priceCents * item.quantity;
        const shippingCost = deliveryOption.priceCents;

        totalCostCents += productCost + shippingCost;

        const estimatedDeliveryTimeMs =
          Date.now() +
          deliveryOption.deliveryDays * 24 * 60 * 60 * 1000;

        return {
          productId: item.productId,
          quantity: item.quantity,
          estimatedDeliveryTimeMs
        };
      })
    );

    totalCostCents = Math.round(totalCostCents * 1.1);

    const order = await Order.create({
      id: crypto.randomUUID(),
      userId,
      orderTimeMs: Date.now(),
      totalCostCents,
      products
    });

    await CartItem.deleteMany({ userId });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      error: 'Unable to create order.'
    });
  }
});

// GET ONE ORDER
router.get('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    let order = await Order.findOne({
      id: orderId,
      userId: req.user.userId
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (req.query.expand === 'products') {
      const products = await Promise.all(
        order.products.map(async (item) => {
          const productDetails = await Product.findOne({
            id: item.productId
          });

          return {
            ...item,
            product: productDetails
          };
        })
      );

      order = {
        ...order.toObject(),
        products
      };
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Unable to retrieve order.' });
  }
});

export default router;
