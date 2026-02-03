import { prisma } from '../utils/prisma.js';
import ping from "ping";

export function startMonitoring() {
    const runChecks = async () => {
        console.log('[monitoring]: Running health checks at', new Date().toISOString());
        try {
            const servers = await prisma.server.findMany({
                where: { monitoringEnabled: true },
            });

            for (const server of servers) {
                await checkServer(server);
            }
        } catch (error) {
            console.error('[monitoring]: Error fetching servers:', error);
        }
    };

    // Run every 10 seconds
    const intervalMs = 10000;
    setInterval(runChecks, intervalMs);

    // Run immediately on start
    runChecks();

    console.log(`[monitoring]: Health check engine started (${intervalMs / 1000}s interval)`);
}

async function checkServer(server: any) {
    const start = Date.now();
    let status = "DOWN";
    let responseTimeMs = 0;
    let checkType: "HTTP" | "PING" = "HTTP";

    try {
        const host = server.host.trim();

        // -----------------------------
        // Case 1: URL → HTTP Check
        // -----------------------------
        if (host.startsWith("http://") || host.startsWith("https://")) {
            checkType = "HTTP";

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);

            const response = await fetch(host, {
                signal: controller.signal,
                headers: { "User-Agent": "ServerPulse-Monitor/1.0" },
            });

            clearTimeout(timeoutId);

            if (response.status >= 200 && response.status < 400) {
                status = "UP";
            }

            responseTimeMs = Date.now() - start;
        }

        // -----------------------------
        // Case 2: IP / Hostname → Ping Check
        // -----------------------------
        else {
            checkType = "PING";

            const pingResult = await ping.promise.probe(host, {
                timeout: 5, // seconds
            });

            if (pingResult.alive) {
                status = "UP";
                responseTimeMs = pingResult.time
                    ? Number(pingResult.time)
                    : Date.now() - start;
            } else {
                status = "DOWN";
                responseTimeMs = Date.now() - start;
            }
        }
    } catch (error) {
        status = "DOWN";
        responseTimeMs = Date.now() - start;
    }

    // -----------------------------
    // Save Result in DB
    // -----------------------------
    try {
        await prisma.healthCheckResult.create({
            data: {
                serverId: server.id,
                status,
                responseTimeMs,
            },
        });
    } catch (err) {
        console.error(`[monitoring]: Failed to save result for ${server.name}:`, err);
    }

    console.log(
        `[monitoring]: [${checkType}] Server ${server.name} (${server.host}) is ${status} (${responseTimeMs}ms)`
    );
}