const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
  try {
    const validData = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    
    // Assign validated data back to request object
    req.body = validData.body;
    req.query = validData.query;
    req.params = validData.params;
    
    next();
  } catch (error) {
    const errorMessage = error.errors.map((details) => details.message).join(', ');
    return next(new ApiError(400, errorMessage));
  }
};

module.exports = validate;
