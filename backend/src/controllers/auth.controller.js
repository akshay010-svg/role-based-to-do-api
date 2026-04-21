const catchAsync = require('../utils/catchAsync');
const authService = require('../services/auth.service');

const register = catchAsync(async (req, res) => {
  const user = await authService.registerUser(req.body);
  const tokens = await authService.generateAuthTokens(user);
  res.status(201).json({ 
    user: { id: user.id, name: user.name, email: user.email, role: user.role }, 
    tokens 
  });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.loginUser(email, password);
  const tokens = await authService.generateAuthTokens(user);
  res.json({ 
    user: { id: user.id, name: user.name, email: user.email, role: user.role }, 
    tokens 
  });
});

const refreshTokens = catchAsync(async (req, res) => {
  const tokens = await authService.refreshAuth(req.body.refreshToken);
  res.json({ ...tokens });
});

module.exports = {
  register,
  login,
  refreshTokens,
};
