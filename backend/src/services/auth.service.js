const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * Register a new user
 */
const registerUser = async (data) => {
  if (await prisma.user.findUnique({ where: { email: data.email } })) {
    throw new ApiError(400, 'Email already taken');
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  
  const user = await prisma.user.create({
    data: {
      ...data,
      password: hashedPassword,
    },
  });

  return user;
};

/**
 * Login user
 */
const loginUser = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  return user;
};

/**
 * Generate auth tokens
 */
const generateAuthTokens = async (user) => {
  const accessToken = jwt.sign({ sub: user.id }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

  const refreshToken = jwt.sign({ sub: user.id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });

  const expiresDays = parseInt(env.JWT_REFRESH_EXPIRES_IN.replace('d', ''));
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresDays);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    access: {
      token: accessToken,
    },
    refresh: {
      token: refreshToken,
    },
  };
};

/**
 * Refresh tokens
 */
const refreshAuth = async (refreshToken) => {
  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    
    // Check if token exists in DB and is valid
    const refreshTokenDoc = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!refreshTokenDoc || refreshTokenDoc.expiresAt < new Date()) {
      throw new Error();
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new Error();
    }

    // Delete the old refresh token
    await prisma.refreshToken.delete({ where: { id: refreshTokenDoc.id } });

    // Generate new tokens
    return generateAuthTokens(user);
  } catch (error) {
    throw new ApiError(401, 'Please authenticate');
  }
};

module.exports = {
  registerUser,
  loginUser,
  generateAuthTokens,
  refreshAuth,
};
