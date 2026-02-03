import { Response, NextFunction } from 'express';

export function authorize(roles: string[]) {
    return (req: any, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Support both req.user.role and handle cases where it might be missing or wrongly typed
        const userRole = req.user.role;

        if (!userRole || !roles.includes(userRole)) {
            return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
        }

        next();
    };
}
