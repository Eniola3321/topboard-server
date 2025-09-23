import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    cookieExpiresIn: process.env.JWT_COOKIE_EXPIRES_IN
      ? parseInt(process.env.JWT_COOKIE_EXPIRES_IN, 10)
      : 15,
  },
  email: {
    username: process.env.EMAIL_USERNAME,
    password: process.env.EMAIL_PASSWORD,
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT, 10) : 587,
    from: process.env.EMAIL_FROM || 'Akon <"akon01@io">',
  },
  database: {
    mongodb: {
      mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/topboard',
    },
  },
};
