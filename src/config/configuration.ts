export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  // Support both MONGODB_URI and legacy MONGO_URI
  mongoUri:
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/nestjs-backend',
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
  // Set USE_MOCK_QUEUE=true to skip RabbitMQ in local development
  useMockQueue: process.env.USE_MOCK_QUEUE === 'true',
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
  },
});
