import { Request, Response } from 'express';
import * as ipService from '../services/ip.service.js';
import { assignIpSchema } from '../utils/validation.js';

export async function listAssignments(req: Request, res: Response) {
    try {
        const assignments = await ipService.getAllAssignments();
        res.json(assignments);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}

export async function getStatus(req: Request, res: Response) {
    try {
        const status = await ipService.getIpStatus();
        res.json(status);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}

export async function assign(req: Request, res: Response) {
    try {
        const validatedData = assignIpSchema.parse(req.body);
        const result = await ipService.assignIp(validatedData);
        res.status(201).json(result);
    } catch (error: any) {
        if (error.name === 'ZodError') return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: error.message });
    }
}

export async function release(req: Request, res: Response) {
    try {
        const result = await ipService.releaseIp(req.params.id as string);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
}
