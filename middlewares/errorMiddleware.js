const ErrorResponse = require('../utils/errorHandler');
const formatResponse = require('../utils/responseFormatter');

const errorMiddleware = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error to console for dev
  console.error(`[Error]: ${err.stack?.split('\n')[0]}`);

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found. Invalid ID: ${err.value}`;
    error = new ErrorResponse(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate value entered for field: ${field}`;
    error = new ErrorResponse(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message).join(', ');
    error = new ErrorResponse(message, 400);
  }

  // Multer File Upload Error
  if (err.name === 'MulterError') {
    const message = `File upload error: ${err.message}`;
    error = new ErrorResponse(message, 400);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  return formatResponse(res, statusCode, false, message, process.env.NODE_ENV === 'development' ? err.stack : null);
};

module.exports = errorMiddleware;
