const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const cookieParser = require('cookie-parser');

// Middleware
app.use(express.json()); // Allows parsing JSON bodies
app.use(cookieParser()); // Allows reading HTTP cookies
app.use(cors({ origin: true, credentials: true })); // Allows secure cookie transport across origins
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // HTTP request logger
}

// Custom Logger Middleware
const loggerMiddleware = require('./middlewares/loggerMiddleware');
app.use(loggerMiddleware);

// Expose uploads directory statically so images can be accessed via URL
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Route files
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const profileRoutes = require('./routes/profileRoutes');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
// profileRoutes already has '/profile' and '/settings' prefixed inside it
app.use('/api', profileRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

// API Status Health Check
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running smoothly',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
const errorHandler = require('./middlewares/errorMiddleware');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
