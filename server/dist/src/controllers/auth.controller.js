import * as authService from '../services/auth.service.js';
import { loginSchema } from '../utils/validation.js';
export async function login(req, res) {
    try {
        const validatedData = loginSchema.parse(req.body);
        const result = await authService.login(validatedData.username, validatedData.password);
        res.json(result);
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ error: error.errors });
        }
        res.status(401).json({ error: error.message });
    }
}
export async function me(req, res) {
    res.json({ user: req.user });
}
