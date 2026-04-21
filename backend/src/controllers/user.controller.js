const catchAsync = require('../utils/catchAsync');
const userService = require('../services/user.service');

const getUsers = catchAsync(async (req, res) => {
  const users = await userService.getUsers();
  res.json(users);
});

module.exports = {
  getUsers,
};
