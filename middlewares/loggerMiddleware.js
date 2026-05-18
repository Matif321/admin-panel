const fs = require('fs');
const path = require('path');

// Basic request logger to log method, url, and timestamp
const loggerMiddleware = (req, res, next) => {
  const method = req.method;
  const url = req.url;
  const time = new Date().toISOString();
  
  const logMessage = `[${time}] ${method} ${url}`;
  
  // Console logging
  console.log(logMessage);
  
  next();
};

module.exports = loggerMiddleware;
