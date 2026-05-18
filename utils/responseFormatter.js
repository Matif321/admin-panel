/**
 * Standardized API Response Formatter
 * @param {Object} res - Express response object
 * @param {Number} statusCode - HTTP status code
 * @param {Boolean} success - True if successful, false otherwise
 * @param {String} message - Message describing the outcome
 * @param {Object|Array} data - Data payload (optional)
 */
const formatResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

module.exports = formatResponse;
