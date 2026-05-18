const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a product name'],
      trim: true,
      maxlength: [100, 'Product name cannot be more than 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Eyes Products',
        'Lip Products',
        'Face Products',
        'Skincare',
        'Herbal Wellness',
      ],
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price cannot be negative'],
      default: 0,
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Please add stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    finish: {
      type: String,
      trim: true,
    },
    skinType: {
      type: String,
      trim: true,
    },
    benefits: {
      type: String,
      trim: true,
    },
    howToUse: {
      type: String,
      trim: true,
    },
    productImage: {
      type: String,
      default: 'no-photo.jpg',
    },
    description: {
      type: String,
      required: [true, 'Please add a product description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: ['In Stock', 'Out of Stock'],
      default: 'In Stock',
    },
  },
  {
    timestamps: true,
  }
);

// Auto update stock status before saving
productSchema.pre('save', function () {
  this.status = this.stockQuantity <= 0 ? 'Out of Stock' : 'In Stock';
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;