const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// JWT Configuration
const jwtConfig = {
  secret: process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex'),
  expiresIn: '7d',
  issuer: 'smartexpense-app',
  audience: 'smartexpense-users',
  algorithm: 'HS256'
};

// Generate JWT token
const generateToken = (payload) => {
  try {
    const tokenPayload = {
      userId: payload.userId,
      email: payload.email,
      subscriptionType: payload.subscriptionType || 'free',
      // Add issued at time
      iat: Math.floor(Date.now() / 1000)
    };

    return jwt.sign(tokenPayload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience,
      algorithm: jwtConfig.algorithm
    });
  } catch (error) {
    throw new Error('Token generation failed: ' + error.message);
  }
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, jwtConfig.secret, {
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience,
      algorithms: [jwtConfig.algorithm]
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed: ' + error.message);
    }
  }
};

// Generate refresh token (for future use)
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Generate password reset token
const generateResetToken = () => {
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  return {
    token: resetToken,
    hashedToken: hashedToken,
    expires: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  };
};

// Generate email verification token
const generateEmailVerificationToken = () => {
  const verifyToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(verifyToken).digest('hex');
  return {
    token: verifyToken,
    hashedToken: hashedToken,
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  };
};

// Decode token without verification (for extracting payload)
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    throw new Error('Token decode failed: ' + error.message);
  }
};

// Check if token is expired
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    return decoded.exp < Math.floor(Date.now() / 1000);
  } catch (error) {
    return true;
  }
};

// Get token expiration time
const getTokenExpiration = (token) => {
  try {
    const decoded = jwt.decode(token);
    return decoded.exp ? new Date(decoded.exp * 1000) : null;
  } catch (error) {
    return null;
  }
};

// Hash token (for storing sensitive tokens in database)
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Validate JWT secret strength
const validateJWTSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.warn('⚠️ JWT_SECRET not set in environment variables');
    return false;
  }
  if (secret.length < 32) {
    console.warn('⚠️ JWT_SECRET should be at least 32 characters long');
    return false;
  }
  return true;
};

module.exports = {
  jwtConfig,
  generateToken,
  verifyToken,
  generateRefreshToken,
  generateResetToken,
  generateEmailVerificationToken,
  decodeToken,
  isTokenExpired,
  getTokenExpiration,
  hashToken,
  validateJWTSecret
};
