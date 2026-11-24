import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables before anything else
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  ShilpSetu Backend REST API running on PORT ${PORT}`);
    console.log(`  Base URL: http://localhost:${PORT}/api/v1`);
    console.log(`  Health:   http://localhost:${PORT}/api/v1/health`);
    console.log(`  Mode:     ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
  });

  // Handle Unhandled Promise Rejections
  process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection Error: ${err.message}`);
    // Keep server running in dev
  });
};

startServer();
