import { prisma } from '../utils/prisma.js';

const SUBNET_PREFIX = '192.168.1';
const FULL_RANGE = Array.from({ length: 254 }, (_, i) => `${SUBNET_PREFIX}.${i + 1}`);

export async function getAllAssignments() {
    return await prisma.ipAssignment.findMany({
        orderBy: { assignedAt: 'desc' },
    });
}

export async function getActiveAssignments() {
    return await prisma.ipAssignment.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { assignedAt: 'desc' },
    });
}

export async function getReleasedAssignments() {
    return await prisma.ipAssignment.findMany({
        where: { status: 'RELEASED' },
        orderBy: { releasedAt: 'desc' },
    });
}

export async function assignIp(data: any) {
    const existingActive = await prisma.ipAssignment.findFirst({
        where: {
            ipAddress: data.ipAddress,
            status: 'ACTIVE',
        },
    });

    if (existingActive) {
        throw new Error('IP address is already actively assigned');
    }

    return await prisma.ipAssignment.create({
        data: {
            ...data,
            status: 'ACTIVE',
        },
    });
}

export async function releaseIp(id: string) {
    return await prisma.ipAssignment.update({
        where: { id },
        data: {
            status: 'RELEASED',
            releasedAt: new Date(),
        },
    });
}

export async function getIpStatus() {
    const assignments = await prisma.ipAssignment.findMany({
        where: { status: 'ACTIVE' },
        select: { ipAddress: true },
    });

    const activeIps = new Set(assignments.map(a => a.ipAddress));

    const releasedAssignments = await prisma.ipAssignment.findMany({
        where: { status: 'RELEASED' },
        select: { ipAddress: true },
        orderBy: { releasedAt: 'desc' },
    });

    // Reallocatable IPs are those that were released and are not currently active
    const releasedIps = releasedAssignments
        .map((a: { ipAddress: string }) => a.ipAddress)
        .filter((ip: string) => !activeIps.has(ip));

    // Unique reallocatable IPs
    const uniqueReleasedIps = Array.from(new Set(releasedIps));

    // Available IPs from the full range that are neither active nor released
    const unusedIps = FULL_RANGE.filter((ip: string) => !activeIps.has(ip) && !uniqueReleasedIps.includes(ip));

    const nextNewIp = unusedIps.length > 0 ? unusedIps[0] : null;

    return {
        activeCount: activeIps.size,
        availableCount: FULL_RANGE.length - activeIps.size,
        reallocatableIps: uniqueReleasedIps,
        nextNewIp,
        remainingUnusedCount: unusedIps.length
    };
}
