
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import connectDB from './config/db.js';

import productRoutes from './routes/products.js';
import deliveryOptionRoutes from './routes/deliveryOptions.js';
import cartItemRoutes from './routes/cartItems.js';
import orderRoutes from './routes/orders.js';
import paymentSummaryRoutes from './routes/paymentSummary.js';
import authRoutes from './routes/auth.js';

import protect from './middleware/auth.js';

import { Product } from './models/Product.js';
import { DeliveryOption } from './models/DeliveryOption.js';

import { defaultProducts } from './defaultData/defaultProducts.js';
import { defaultDeliveryOptions } from './defaultData/defaultDeliveryOptions.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://ecommerce-project-artb.onrender.com',
    'https://ecommerce-project-green-five.vercel.app'
  ]
}));

app.use(express.json());

app.use('/images', express.static(path.join(__dirname, 'images')));

// Authentication
app.use('/api/auth', authRoutes);

// Public routes
app.use('/api/products', productRoutes);
app.use('/api/delivery-options', deliveryOptionRoutes);

// Protected customer routes
app.use('/api/cart-items', protect, cartItemRoutes);
app.use('/api/orders', protect, orderRoutes);
app.use('/api/payment-summary', protect, paymentSummaryRoutes);

// Static frontend
app.use(express.static(path.join(__dirname, 'dist')));

// Handle frontend routes
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');

  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('index.html not found');
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    error: 'Something went wrong!'
  });
});

// Seed default products and delivery options
async function seedDatabase() {
  for (const product of defaultProducts) {
    const keywords = Array.isArray(product.keywords)
      ? product.keywords
      : String(product.keywords || '')
          .split(',')
          .map(word => word.trim())
          .filter(Boolean);

    await Product.updateOne(
      { id: product.id },
      { $setOnInsert: { ...product, keywords } },
      { upsert: true }
    );
  }

  for (const option of defaultDeliveryOptions) {
    await DeliveryOption.updateOne(
      { id: option.id },
      { $setOnInsert: option },
      { upsert: true }
    );
  }

  console.log('Default products and delivery options checked.');
}

// Start server
async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
}

startServer();
