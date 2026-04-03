import express from 'express';
import mongoose from 'mongoose';

const healthRouter = express.Router();

healthRouter.get('/', (req, res) => {
  console.log('Health route hit');

  const dbState = mongoose.connection.readyState;
  const dbStatus =
    dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';

  res.status(200).json({
    status: 'OK',
    message: 'Server is awake!',
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

export default healthRouter;
