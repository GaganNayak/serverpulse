import cron from 'node-cron';
import { prisma } from '../utils/prisma.js';

export function startMonitoring() {
    // Run every 5 minutes: */5 * * * *
    cron.schedule('*/1 * * * *', async () => {
        console.log('[monitoring]: Running health checks at', new Date().toISOString());
        const servers = await prisma.server.findMany({
            where: { monitoringEnabled: true },
        });

        for (const server of servers) {
            await checkServer(server);
        }
    });

    console.log('[monitoring]: Health check engine started (1-minute interval)');
}

async function checkServer(server: any) {
    const start = Date.now();
    let status = 'DOWN';
    let responseTimeMs = 0;

    try {
        const url = server.host.startsWith('http') ? server.host : `http://${server.host}`;

        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'ServerPulse-Monitor/1.0' }
        });

        clearTimeout(id);

        if (response.status >= 200 && response.status < 400) {
            status = 'UP';
        } else {
            status = 'DOWN';
        }
        responseTimeMs = Date.now() - start;
    } catch (error) {
        status = 'DOWN';
        responseTimeMs = Date.now() - start;
    }

    await prisma.healthCheckResult.create({
        data: {
            serverId: server.id,
            status,
            responseTimeMs,
        },
    });

    console.log(`[monitoring]: Server ${server.name} (${server.host}) is ${status} (${responseTimeMs}ms)`);
}
