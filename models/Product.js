const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a product name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a product description'],
    },
    category: {
      // References the Category model
      type: mongoose.Schema.ObjectId,
      ref: 'Category',
      required: true,
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
      default: 0.0,
    },
    stock: {
      type: Number,
      required: [true, 'Please add stock count'],
      default: 0,
    },
    status: {
      type: String,
      enum: ['In Stock', 'Out of Stock'],
      default: 'In Stock',
    },
    imageUrl: {
      type: String,
      default: 'no-photo.jpg',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to automatically update stock status based on stock count
productSchema.pre('save', function () {
  if (this.stock === 0) {
    this.status = 'Out of Stock';
  } else {
    this.status = 'In Stock';
  }
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;






// const mongoose = require('mongoose');

// const productSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: [true, 'Please add a product name'],
//       trim: true,
//       maxlength: [100, 'Product name cannot be more than 100 characters'],
//     },

//     description: {
//       type: String,
//       required: [true, 'Please add a product description'],
//       maxlength: [1000, 'Description cannot exceed 1000 characters'],
//     },

//     category: {
//       type: mongoose.Schema.ObjectId,
//       ref: 'Category',
//       required: [true, 'Please select a category'],
//     },

//     price: {
//       type: Number,
//       required: [true, 'Please add a price'],
//       min: [0, 'Price cannot be negative'],
//     },

//     stock: {
//       type: Number,
//       required: [true, 'Please add stock count'],
//       min: [0, 'Stock cannot be negative'],
//     },

//     status: {
//       type: String,
//       enum: ['In Stock', 'Out of Stock'],
//     },

//     imageUrl: {
//       type: String,
//       default: 'no-photo.jpg',
//     },

//     //  Optional but PRO feature
//     ratings: {
//       type: Number,
//       default: 0,
//       min: 0,
//       max: 5,
//     },

//     numReviews: {
//       type: Number,
//       default: 0,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );


// //  Auto update stock status
// productSchema.pre('save', function () {
//   this.status = this.stock === 0 ? 'Out of Stock' : 'In Stock';
// });


// //  Text index for search performance
// productSchema.index({ name: 'text', description: 'text' });


// const Product = mongoose.model('Product', productSchema);

// module.exports = Product;