'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Clock, Activity, Signal } from 'lucide-react';
import { toast } from 'sonner';

interface HealthResult {
    id: string;
    status: 'UP' | 'DOWN';
    responseTimeMs: number;
    checkedAt: string;
}

interface ServerDetail {
    id: string;
    name: string;
    host: string;
    environment: string;
    monitoringEnabled: boolean;
    healthCheckResults: HealthResult[];
}

export default function ServerDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [server, setServer] = useState<ServerDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServer = async () => {
            try {
                const res = await api.get(`/servers/${params.id}`);
                setServer(res.data);
            } catch (error) {
                toast.error('Failed to fetch server details');
                router.push('/servers');
            } finally {
                setLoading(false);
            }
        };
        if (params.id) fetchServer();
    }, [params.id, router]);

    if (loading) return <div>Loading details...</div>;
    if (!server) return <div>Server not found</div>;

    const lastStatus = server.healthCheckResults[0];

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        {server.name}
                        {lastStatus && (
                            <Badge className={
                                lastStatus.status === 'UP' ? 'bg-green-600' : 'bg-red-600'
                            }>
                                {lastStatus.status}
                            </Badge>
                        )}
                    </h2>
                    <p className="text-muted-foreground flex items-center gap-2 mt-1">
                        <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{server.host}</span>
                        <span>•</span>
                        <span>{server.environment}</span>
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Response Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {lastStatus?.responseTimeMs ?? '-'} ms
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Last check</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Monitoring</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            {server.monitoringEnabled ? (
                                <span className="text-green-600 flex items-center gap-2">
                                    <Activity className="h-5 w-5" /> Active
                                </span>
                            ) : (
                                <span className="text-slate-400">Paused</span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Status</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Last Checked</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-medium">
                            {lastStatus ? format(new Date(lastStatus.checkedAt), 'HH:mm:ss') : 'Never'}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {lastStatus ? format(new Date(lastStatus.checkedAt), 'MMM dd, yyyy') : ''}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Health History
                    </CardTitle>
                    <CardDescription>Recent health check results (Last 20 checks)</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {server.healthCheckResults.map((result) => (
                            <div key={result.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                <div className="flex items-center gap-4">
                                    <div className={`h-2 w-2 rounded-full ${result.status === 'UP' ? 'bg-green-500' : 'bg-red-500'}`} />
                                    <div className="flex flex-col">
                                        <span className="font-medium">
                                            {result.status === 'UP' ? 'Operational' : 'Service Down'}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {format(new Date(result.checkedAt), 'PPpp')}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-sm font-medium font-mono text-slate-600">
                                    {result.responseTimeMs}ms
                                </div>
                            </div>
                        ))}
                        {server.healthCheckResults.length === 0 && (
                            <div className="text-center text-muted-foreground py-8">
                                No health check data available yet.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
