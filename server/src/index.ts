import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './utils/prisma.js';
import authRoutes from './routes/auth.routes.js';
import serverRoutes from './routes/server.routes.js';
import ipRoutes from './routes/ip.routes.js';
import { startMonitoring } from './services/monitoring.service.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/ips', ipRoutes);

// Health check for the API itself
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start the health check engine
startMonitoring();

// app.listen(port, () => {
//     console.log(`[server]: Server is running at http://localhost:${port}`);
// });

app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
});
