import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export async function signup(data: { name?: string; username: string; email: string; password: string }) {
    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { username: data.username },
                { email: data.email }
            ]
        }
    });

    if (existingUser) {
        throw new Error('Username or email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
        data: {
            name: data.name,
            username: data.username,
            email: data.email,
            password: hashedPassword,
        },
    });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, {
        expiresIn: '24h',
    });

    return {
        user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role },
        token,
    };
}

export async function login(identifier: string, password: string) {
    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { username: identifier },
                { email: identifier }
            ]
        }
    });

    if (!user) {
        throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, {
        expiresIn: '24h',
    });

    return {
        user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role },
        token,
    };
}
