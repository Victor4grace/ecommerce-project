import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    productId: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    deliveryOptionId: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

cartItemSchema.index(
  { userId: 1, productId: 1 },
  { unique: true }
);

export const CartItem = mongoose.model('CartItem', cartItemSchema);