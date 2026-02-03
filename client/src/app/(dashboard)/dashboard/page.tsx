'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Server, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface Stats {
    totalServers: number;
    serversUp: number;
    serversDown: number;
    recentFailures: any[];
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/servers/stats');
                setStats(res.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();

        // Refresh every 10 seconds
        const interval = setInterval(fetchStats, 10000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div>Loading statistics...</div>;

    const cards = [
        {
            title: 'Total Servers',
            value: stats?.totalServers || 0,
            icon: Server,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50'
        },
        {
            title: 'Servers UP',
            value: stats?.serversUp || 0,
            icon: CheckCircle2,
            color: 'text-green-600',
            bgColor: 'bg-green-50'
        },
        {
            title: 'Servers DOWN',
            value: stats?.serversDown || 0,
            icon: XCircle,
            color: 'text-red-600',
            bgColor: 'bg-red-50'
        },
    ];

    return (
        <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card) => (
                    <Card key={card.title}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-sm font-medium text-slate-500">{card.title}</CardTitle>
                            <div className={cn("p-2 rounded-md", card.bgColor)}>
                                <card.icon className={cn("h-4 w-4", card.color)} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{card.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Failures */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-red-600" />
                        <CardTitle>Recent Failures</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    {stats?.recentFailures.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            No recent failures detected. All systems healthy!
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Server</TableHead>
                                    <TableHead>Host</TableHead>
                                    <TableHead>Env</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stats?.recentFailures.map((failure: any) => (
                                    <TableRow key={failure.id}>
                                        <TableCell className="font-medium">{failure.server.name}</TableCell>
                                        <TableCell>{failure.server.host}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{failure.server.environment}</Badge>
                                        </TableCell>
                                        <TableCell className="text-slate-500">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm font-medium text-slate-700">
                                                    {format(new Date(failure.checkedAt), 'HH:mm:ss')}
                                                </span>
                                                <span className="text-[10px] flex items-center gap-1">
                                                    <Clock className="h-2 w-2" />
                                                    {formatDistanceToNow(new Date(failure.checkedAt), { addSuffix: true })}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className="bg-red-100 text-red-600 border-red-200">
                                                DOWN
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

// Utility function duplicated for simplicity in this slide
function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
