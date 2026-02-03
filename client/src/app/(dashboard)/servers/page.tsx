'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogDescription
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Search, Server as ServerIcon, MoreVertical, Trash2, Edit, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface Server {
    id: string;
    name: string;
    host: string;
    environment: 'Production' | 'Staging' | 'Dev';
    monitoringEnabled: boolean;
    healthCheckResults: any[];
}

export default function ServersPage() {
    const { user } = useAuth();
    const [servers, setServers] = useState<Server[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newServer, setNewServer] = useState({
        name: '',
        host: '',
        environment: 'Production',
        monitoringEnabled: true
    });

    const isAdmin = user?.role === 'ADMIN';

    const fetchServers = async () => {
        try {
            const res = await api.get('/servers');
            setServers(res.data);
        } catch (error) {
            toast.error('Failed to load servers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServers();
    }, []);

    const handleAddServer = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/servers', newServer);
            toast.success('Server added successfully');
            setIsAddOpen(false);
            setNewServer({ name: '', host: '', environment: 'Production', monitoringEnabled: true });
            fetchServers();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to add server');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this server?')) return;
        try {
            await api.delete(`/servers/${id}`);
            toast.success('Server deleted');
            fetchServers();
        } catch (error) {
            toast.error('Failed to delete server');
        }
    };

    const filteredServers = servers.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.host.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Servers</h2>
                    <p className="text-muted-foreground">Manage your server inventory and monitoring.</p>
                </div>
                {isAdmin && (
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Plus className="mr-2 h-4 w-4" /> Add Server
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Server</DialogTitle>
                                <DialogDescription>Enter the details of the server to monitor.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleAddServer} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Name</label>
                                    <Input
                                        required
                                        value={newServer.name}
                                        onChange={e => setNewServer({ ...newServer, name: e.target.value })}
                                        placeholder="e.g. Production Web 1"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Host / IP</label>
                                    <Input
                                        required
                                        value={newServer.host}
                                        onChange={e => setNewServer({ ...newServer, host: e.target.value })}
                                        placeholder="e.g. 192.168.1.1 or example.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Environment</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={newServer.environment}
                                        onChange={e => setNewServer({ ...newServer, environment: e.target.value })}
                                    >
                                        <option value="Production">Production</option>
                                        <option value="Staging">Staging</option>
                                        <option value="Dev">Dev</option>
                                    </select>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Save Server</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search servers..."
                        className="pl-8"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Host</TableHead>
                            <TableHead>Environment</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">Loading...</TableCell>
                            </TableRow>
                        ) : filteredServers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No servers found. Add one to get started.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredServers.map((server) => {
                                const lastCheck = server.healthCheckResults?.[0];
                                return (
                                    <TableRow key={server.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <ServerIcon className="h-4 w-4 text-slate-400" />
                                                <Link href={`/servers/${server.id}`} className="hover:underline text-blue-600">
                                                    {server.name}
                                                </Link>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">{server.host}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{server.environment}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            {lastCheck ? (
                                                <Badge className={
                                                    lastCheck.status === 'UP'
                                                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                        : "bg-red-100 text-red-700 hover:bg-red-200 text-nowrap"
                                                }>
                                                    {lastCheck.status}
                                                    <span className="ml-1 text-[10px] opacity-70">
                                                        ({lastCheck.responseTimeMs}ms)
                                                    </span>
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">Pending</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/servers/${server.id}`}>
                                                        <ExternalLink className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                {isAdmin && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => handleDelete(server.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
