import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },
    image: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    rating: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    priceCents: {
      type: Number,
      required: true
    },
    keywords: {
      type: [String],
      required: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const Product = mongoose.model('Product', productSchema);