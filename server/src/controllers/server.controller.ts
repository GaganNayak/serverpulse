import { Request, Response } from 'express';
import * as serverService from '../services/server.service.js';
import { createServerSchema, updateServerSchema } from '../utils/validation.js';

export async function listServers(req: Request, res: Response) {
    try {
        const servers = await serverService.getAllServers();
        res.json(servers);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}

export async function getServer(req: Request, res: Response) {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
        const server = await serverService.getServerById(req.params.id as string, limit);
        if (!server) return res.status(404).json({ error: 'Server not found' });
        res.json(server);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}

export async function create(req: Request, res: Response) {
    try {
        const validatedData = createServerSchema.parse(req.body);
        const server = await serverService.createServer(validatedData);
        res.status(201).json(server);
    } catch (error: any) {
        if (error.name === 'ZodError') return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: error.message });
    }
}

export async function update(req: Request, res: Response) {
    try {
        const validatedData = updateServerSchema.parse(req.body);
        const server = await serverService.updateServer(req.params.id as string, validatedData);
        res.json(server);
    } catch (error: any) {
        if (error.name === 'ZodError') return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: error.message });
    }
}

export async function remove(req: Request, res: Response) {
    try {
        await serverService.deleteServer(req.params.id as string);
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}

export async function getStats(req: Request, res: Response) {
    try {
        const stats = await serverService.getDashboardStats();
        res.json(stats);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}
