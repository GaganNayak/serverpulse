import { prisma } from '../utils/prisma.js';

export async function getAllServers() {
    return await prisma.server.findMany({
        include: {
            _count: {
                select: { healthCheckResults: true },
            },
            healthCheckResults: {
                take: 1,
                orderBy: { checkedAt: 'desc' },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getServerById(id: string, limit: number = 20) {
    return await prisma.server.findUnique({
        where: { id },
        include: {
            healthCheckResults: {
                take: limit,
                orderBy: { checkedAt: 'desc' },
            },
        },
    });
}

export async function createServer(data: any) {
    return await prisma.server.create({ data });
}

export async function updateServer(id: string, data: any) {
    return await prisma.server.update({
        where: { id },
        data,
    });
}

export async function deleteServer(id: string) {
    return await prisma.server.delete({ where: { id } });
}

export async function getDashboardStats() {
    const totalServers = await prisma.server.count();

    // For UP/DOWN count, we need to check the latest health check for each server
    const servers = await prisma.server.findMany({
        include: {
            healthCheckResults: {
                take: 1,
                orderBy: { checkedAt: 'desc' },
            },
        },
    });

    let serversUp = 0;
    let serversDown = 0;

    servers.forEach((s: any) => {
        const latest = s.healthCheckResults[0];
        if (latest) {
            if (latest.status === 'UP') serversUp++;
            else serversDown++;
        }
    });

    const recentFailures = await prisma.healthCheckResult.findMany({
        where: { status: 'DOWN' },
        take: 10,
        orderBy: { checkedAt: 'desc' },
        include: { server: true },
    });

    return {
        totalServers,
        serversUp,
        serversDown,
        recentFailures,
    };
}
