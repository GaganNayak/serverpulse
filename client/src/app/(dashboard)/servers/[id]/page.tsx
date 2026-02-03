'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Clock, Activity, Signal, Pencil, Check, X, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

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
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [server, setServer] = useState<ServerDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [isEditingEnv, setIsEditingEnv] = useState(false);
    const [editedEnv, setEditedEnv] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isSavingEnv, setIsSavingEnv] = useState(false);

    useEffect(() => {
        const fetchServer = async () => {
            try {
                const res = await api.get(`/servers/${params.id}`);
                setServer(res.data);
                setEditedName(res.data.name);
                setEditedEnv(res.data.environment);
            } catch (error) {
                if (loading) {
                    toast.error('Failed to fetch server details');
                    router.push('/servers');
                }
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchServer();
            // Polling for real-time updates
            const interval = setInterval(fetchServer, 10000); // 10 seconds
            return () => clearInterval(interval);
        }
    }, [params.id, router, loading]);

    const handleSaveName = async () => {
        if (!editedName.trim()) {
            toast.error('Server name cannot be empty');
            return;
        }

        setIsSaving(true);
        try {
            await api.patch(`/servers/${params.id}`, { name: editedName });
            setServer(prev => prev ? { ...prev, name: editedName } : null);
            setIsEditing(false);
            toast.success('Server name updated');
        } catch (error) {
            toast.error('Failed to update server name');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveEnv = async () => {
        setIsSavingEnv(true);
        try {
            await api.patch(`/servers/${params.id}`, { environment: editedEnv });
            setServer(prev => prev ? { ...prev, environment: editedEnv } : null);
            setIsEditingEnv(false);
            toast.success('Environment updated');
        } catch (error) {
            toast.error('Failed to update environment');
        } finally {
            setIsSavingEnv(false);
        }
    };

    if (loading) return <div>Loading details...</div>;
    if (!server) return <div>Server not found</div>;

    const lastStatus = server.healthCheckResults[0];

    const chartData = [...server.healthCheckResults]
        .reverse()
        .map(r => ({
            time: format(new Date(r.checkedAt), 'HH:mm:ss'),
            latency: r.responseTimeMs,
            status: r.status
        }));

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <div className="flex items-center gap-3">
                        {isEditing && isAdmin ? (
                            <div className="flex items-center gap-2">
                                <Input
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    className="h-10 text-2xl font-bold w-full max-w-sm"
                                    autoFocus
                                />
                                <Button size="icon" onClick={handleSaveName} disabled={isSaving}>
                                    <Check className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="outline" onClick={() => {
                                    setIsEditing(false);
                                    setEditedName(server.name);
                                }} disabled={isSaving}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ) : (
                            <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                                {server.name}
                                {isAdmin && (
                                    <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                )}
                                {lastStatus && (
                                    <Badge className={
                                        lastStatus.status === 'UP' ? 'bg-green-600' : 'bg-red-600'
                                    }>
                                        {lastStatus.status}
                                    </Badge>
                                )}
                            </h2>
                        )}
                    </div>
                    <div className="text-muted-foreground flex items-center gap-2 mt-1">
                        <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{server.host}</span>
                        <span>•</span>
                        {isEditingEnv && isAdmin ? (
                            <div className="flex items-center gap-2">
                                <select
                                    value={editedEnv}
                                    onChange={(e) => setEditedEnv(e.target.value)}
                                    className="h-8 px-2 rounded border bg-white text-sm"
                                    autoFocus
                                >
                                    <option value="Production">Production</option>
                                    <option value="Staging">Staging</option>
                                    <option value="Dev">Dev</option>
                                </select>
                                <Button size="icon" className="h-7 w-7" onClick={handleSaveEnv} disabled={isSavingEnv}>
                                    <Check className="h-3 w-3" />
                                </Button>
                                <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => {
                                    setIsEditingEnv(false);
                                    setEditedEnv(server.environment);
                                }} disabled={isSavingEnv}>
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                        ) : (
                            <span className="flex items-center gap-1 group">
                                {server.environment}
                                {isAdmin && (
                                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setIsEditingEnv(true)}>
                                        <Pencil className="h-3 w-3" />
                                    </Button>
                                )}
                            </span>
                        )}
                    </div>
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

            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-blue-600" />
                        Response Time Trend
                    </CardTitle>
                    <CardDescription>Response time (ms) over the last 20 checks</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px] w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="time"
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}ms`}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                            <div className="bg-white p-3 border rounded-lg shadow-sm">
                                                <p className="text-xs text-slate-500 mb-1">{payload[0].payload.time}</p>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-600" />
                                                    <p className="text-sm font-bold">{payload[0].value}ms</p>
                                                </div>
                                                <p className={`text-[10px] mt-1 ${payload[0].payload.status === 'UP' ? 'text-green-600' : 'text-red-600'}`}>
                                                    Status: {payload[0].payload.status}
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="latency"
                                stroke="#2563eb"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorLatency)"
                                animationDuration={1500}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Health History
                    </CardTitle>
                    <CardDescription>Recent health check results (Last 20 checks)</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px] overflow-y-auto pr-2 custom-scrollbar">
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
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
