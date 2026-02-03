'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
    Search,
    Plus,
    MoreVertical,
    Shield,
    ShieldCheck,
    ShieldAlert,
    History,
    Globe,
    RefreshCcw,
    X,
    Check
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface IpAssignment {
    id: string;
    ipAddress: string;
    employeeId: string;
    employeeName: string;
    assetType: 'Laptop' | 'Desktop' | 'Server';
    status: 'ACTIVE' | 'RELEASED';
    assignedAt: string;
    releasedAt: string | null;
}

interface IpStatus {
    activeCount: number;
    availableCount: number;
    reallocatableIps: string[];
    nextNewIp: string | null;
    remainingUnusedCount: number;
}

export default function IpManagementPage() {
    const { user } = useAuth();
    const [assignments, setAssignments] = useState<IpAssignment[]>([]);
    const [status, setStatus] = useState<IpStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isAdmin = user?.role === 'ADMIN';

    // Form state
    const [formData, setFormData] = useState({
        employeeId: '',
        employeeName: '',
        assetType: 'Laptop',
        ipAddress: ''
    });

    const fetchData = async () => {
        try {
            const [assignRes, statusRes] = await Promise.all([
                api.get('/ips'),
                api.get('/ips/status')
            ]);
            setAssignments(assignRes.data);
            setStatus(statusRes.data);

            // Set default IP if available
            if (statusRes.data.reallocatableIps.length > 0) {
                setFormData(prev => ({ ...prev, ipAddress: statusRes.data.reallocatableIps[0] }));
            } else if (statusRes.data.nextNewIp) {
                setFormData(prev => ({ ...prev, ipAddress: statusRes.data.nextNewIp }));
            }
        } catch (error) {
            toast.error('Failed to fetch IP data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRelease = async (id: string) => {
        try {
            await api.post(`/ips/release/${id}`);
            toast.success('IP released successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to release IP');
        }
    };

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/ips/assign', formData);
            toast.success('IP assigned successfully');
            setIsAssignDialogOpen(false);
            setFormData({
                employeeId: '',
                employeeName: '',
                assetType: 'Laptop',
                ipAddress: ''
            });
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to assign IP');
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredAssignments = assignments.filter(a =>
        a.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.ipAddress.includes(searchQuery)
    );

    const activeAssignments = filteredAssignments.filter(a => a.status === 'ACTIVE');
    const releasedAssignments = filteredAssignments.filter(a => a.status === 'RELEASED');

    if (loading) return <div>Loading IP Management...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">IP Management</h2>
                    <p className="text-muted-foreground">Manage and track IP address assignments.</p>
                </div>
                {isAdmin && (
                    <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                Assign IP
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Assign New IP Address</DialogTitle>
                                <DialogDescription>
                                    Fill in the details to assign an IP to an employee asset.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleAssign} className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Employee ID</label>
                                    <Input
                                        required
                                        placeholder="e.g. EMP123"
                                        value={formData.employeeId}
                                        onChange={e => setFormData({ ...formData, employeeId: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Employee Name</label>
                                    <Input
                                        required
                                        placeholder="e.g. John Doe"
                                        value={formData.employeeName}
                                        onChange={e => setFormData({ ...formData, employeeName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Asset Type</label>
                                    <select
                                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                                        value={formData.assetType}
                                        onChange={e => setFormData({ ...formData, assetType: e.target.value as any })}
                                    >
                                        <option value="Laptop">Laptop</option>
                                        <option value="Desktop">Desktop</option>
                                        <option value="Server">Server</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">IP Address</label>
                                    <div className="flex gap-2">
                                        <Input
                                            required
                                            placeholder="e.g. 192.168.1.10"
                                            value={formData.ipAddress}
                                            onChange={e => setFormData({ ...formData, ipAddress: e.target.value })}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                if (status?.reallocatableIps.length! > 0) {
                                                    setFormData({ ...formData, ipAddress: status?.reallocatableIps[0]! });
                                                } else if (status?.nextNewIp) {
                                                    setFormData({ ...formData, ipAddress: status.nextNewIp });
                                                }
                                            }}
                                        >
                                            Auto
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {status?.reallocatableIps.length! > 0
                                            ? `Suggested: ${status?.reallocatableIps[0]} (Freed)`
                                            : `Next available: ${status?.nextNewIp}`}
                                    </p>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? 'Assigning...' : 'Assign IP'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-green-600" />
                            Active Assignments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{status?.activeCount}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <RefreshCcw className="h-4 w-4 text-blue-600" />
                            Reallocatable IPs
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{status?.reallocatableIps.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Globe className="h-4 w-4 text-slate-600" />
                            Subnet Utilization
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {((status?.activeCount || 0) / 254 * 100).toFixed(1)}%
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="active" className="w-full">
                <div className="flex justify-between items-center mb-4">
                    <TabsList>
                        <TabsTrigger value="active" className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4" />
                            Active
                        </TabsTrigger>
                        <TabsTrigger value="freed" className="flex items-center gap-2">
                            <History className="h-4 w-4" />
                            Freed/History
                        </TabsTrigger>
                        <TabsTrigger value="available" className="flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            Available
                        </TabsTrigger>
                    </TabsList>
                    <div className="relative w-64">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search employee or IP..."
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <TabsContent value="active">
                    <Card>
                        <CardContent className="p-0">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">IP Address</th>
                                        <th className="px-6 py-3 font-semibold">Employee</th>
                                        <th className="px-6 py-3 font-semibold">Asset</th>
                                        <th className="px-6 py-3 font-semibold">Assigned</th>
                                        <th className="px-6 py-3 font-semibold text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {activeAssignments.map((a) => (
                                        <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-mono font-medium text-blue-600">{a.ipAddress}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium">{a.employeeName}</div>
                                                <div className="text-xs text-slate-500">{a.employeeId}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="outline">{a.assetType}</Badge>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {format(new Date(a.assignedAt), 'MMM dd, yyyy')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {isAdmin && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => handleRelease(a.id)}
                                                    >
                                                        Release IP
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {activeAssignments.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                                No active assignments found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="freed">
                    <Card>
                        <CardContent className="p-0">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-600 border-b">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">IP Address</th>
                                        <th className="px-6 py-3 font-semibold">Last Owner</th>
                                        <th className="px-6 py-3 font-semibold">Released At</th>
                                        <th className="px-6 py-3 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {releasedAssignments.map((a) => (
                                        <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-slate-600">{a.ipAddress}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-600">{a.employeeName}</div>
                                                <div className="text-xs text-slate-400">{a.employeeId}</div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {a.releasedAt ? format(new Date(a.releasedAt), 'MMM dd, yyyy HH:mm') : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none">Deallocated</Badge>
                                            </td>
                                        </tr>
                                    ))}
                                    {releasedAssignments.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                                                No released history found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="available">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <RefreshCcw className="h-5 w-5 text-blue-600" />
                                    Reallocatable IPs
                                </CardTitle>
                                <CardDescription>IPs that were previously released and are ready for reuse.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {status?.reallocatableIps.map(ip => (
                                        <Badge key={ip} variant="secondary" className="font-mono px-3 py-1 cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors" onClick={() => {
                                            setFormData({ ...formData, ipAddress: ip });
                                            setIsAssignDialogOpen(true);
                                        }}>
                                            {ip}
                                        </Badge>
                                    ))}
                                    {status?.reallocatableIps.length === 0 && (
                                        <p className="text-sm text-slate-500">No IPs to reallocate.</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Plus className="h-5 w-5 text-green-600" />
                                    Next New IPs
                                </CardTitle>
                                <CardDescription>Fresher IPs from the subnet range that have never been used.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border">
                                        <span className="font-mono text-lg font-bold text-slate-700">{status?.nextNewIp || 'None available'}</span>
                                        <Badge>Next available</Badge>
                                    </div>
                                    <p className="text-sm text-slate-500">
                                        Remaining unused IPs: <span className="font-bold text-slate-700">{status?.remainingUnusedCount}</span>
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
