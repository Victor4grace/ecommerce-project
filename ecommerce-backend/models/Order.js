import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    orderTimeMs: {
      type: Number,
      required: true
    },
    totalCostCents: {
      type: Number,
      required: true
    },
    products: {
      type: [mongoose.Schema.Types.Mixed],
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

orderSchema.index({ userId: 1, createdAt: 1 });

export const Order = mongoose.model('Order', orderSchema);