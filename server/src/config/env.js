import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env before any controller, JWT utility, or app module reads process.env
dotenv.config({ path: path.join(__dirname, '../../.env') });
