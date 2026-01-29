import * as serverService from '../services/server.service.js';
import { createServerSchema, updateServerSchema } from '../utils/validation.js';
export async function listServers(req, res) {
    try {
        const servers = await serverService.getAllServers();
        res.json(servers);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}
export async function getServer(req, res) {
    try {
        const server = await serverService.getServerById(req.params.id);
        if (!server)
            return res.status(404).json({ error: 'Server not found' });
        res.json(server);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}
export async function create(req, res) {
    try {
        const validatedData = createServerSchema.parse(req.body);
        const server = await serverService.createServer(validatedData);
        res.status(201).json(server);
    }
    catch (error) {
        if (error.name === 'ZodError')
            return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: error.message });
    }
}
export async function update(req, res) {
    try {
        const validatedData = updateServerSchema.parse(req.body);
        const server = await serverService.updateServer(req.params.id, validatedData);
        res.json(server);
    }
    catch (error) {
        if (error.name === 'ZodError')
            return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: error.message });
    }
}
export async function remove(req, res) {
    try {
        await serverService.deleteServer(req.params.id);
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}
export async function getStats(req, res) {
    try {
        const stats = await serverService.getDashboardStats();
        res.json(stats);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}
