import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            password: adminPassword,
        },
    });
    console.log('Seeded admin user:', admin.username);
    const exampleServer = await prisma.server.create({
        data: {
            name: 'Google DNS',
            host: '8.8.8.8',
            environment: 'Production',
            monitoringEnabled: true,
        },
    });
    console.log('Seeded example server:', exampleServer.name);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
