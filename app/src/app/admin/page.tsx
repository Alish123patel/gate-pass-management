"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import {
    LogOut,
    ShieldAlert,
    Users,
    Database,
    Activity,
    Settings,
    FileText
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalPasses: 0,
        activePasses: 0,
        pendingPasses: 0
    });

    useEffect(() => {
        if (user && user.role !== "admin") {
            router.push("/");
        }
    }, [user, router]);

    useEffect(() => {
        if (!user) return;
        const now = new Date();
        setStats({
            totalUsers: db.users.filter(() => true).length,
            totalPasses: db.gatePasses.filter(() => true).length,
            activePasses: db.gatePasses.filter(p => p.status === "approved" && new Date(p.valid_until) > now && !p.exit_marked).length,
            pendingPasses: db.gatePasses.filter(p => p.status === "pending" || p.status === "justification_required").length
        });
    }, [user]);

    if (!user || user.role !== "admin") return null;

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="bg-surface border-b border-border px-6 py-3.5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/12 flex items-center justify-center">
                        <ShieldAlert className="text-primary" size={18} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">E-Gate Pass System</p>
                        <h1 className="text-sm font-bold text-foreground leading-tight">Admin Console</h1>
                        <p className="text-[10px] text-foreground/50">System Administrator ({user.name})</p>
                    </div>
                </div>
                <button
                    onClick={() => { logout(); router.push("/login") }}
                    className="text-error hover:bg-error/10 p-2 rounded-full transition-colors"
                    title="Logout"
                >
                    <LogOut size={20} />
                </button>
            </header>

            <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-1">System Overview</h2>
                    <p className="text-foreground/60 text-sm">Monitor college activities and smart gate pass dataset.</p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-primary/10 text-primary rounded-xl">
                                <Users size={20} />
                            </div>
                            <span className="text-xs font-semibold text-success bg-success/15 px-2 py-1 rounded-full">+12%</span>
                        </div>
                        <p className="text-sm font-medium text-foreground/60 mb-1">Registered Users</p>
                        <h3 className="text-3xl font-bold">{stats.totalUsers}</h3>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-warning/10 text-warning rounded-xl">
                                <Activity size={20} />
                            </div>
                            <span className="text-xs font-semibold text-warning bg-warning/15 px-2 py-1 rounded-full">Live</span>
                        </div>
                        <p className="text-sm font-medium text-foreground/60 mb-1">Active Passes</p>
                        <h3 className="text-3xl font-bold">{stats.activePasses}</h3>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-error/10 text-error rounded-xl">
                                <FileText size={20} />
                            </div>
                            <span className="text-xs font-semibold text-error bg-error/15 px-2 py-1 rounded-full">Wait</span>
                        </div>
                        <p className="text-sm font-medium text-foreground/60 mb-1">Pending Passes</p>
                        <h3 className="text-3xl font-bold">{stats.pendingPasses}</h3>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-success/10 text-success rounded-xl">
                                <Database size={20} />
                            </div>
                        </div>
                        <p className="text-sm font-medium text-foreground/60 mb-1">Total Pass Requests</p>
                        <h3 className="text-3xl font-bold">{stats.totalPasses}</h3>
                    </motion.div>
                </div>

                {/* Dataset Section */}
                <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-border/50 flex justify-between items-center bg-surface-hover/30">
                        <div>
                            <h3 className="text-lg font-bold flex items-center gap-2"><Database size={18} className="text-primary" /> Student Dataset</h3>
                            <p className="text-sm text-foreground/50">Verified students eligible for signup</p>
                        </div>
                        <button className="flex items-center gap-2 bg-surface border border-border px-4 py-2 rounded-lg hover:bg-surface-hover transition-colors text-sm font-medium">
                            <Settings size={16} /> Default DB
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-surface-hover/50 text-foreground/70 font-medium">
                                <tr>
                                    <th className="px-6 py-4">Enrollment No</th>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Department</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {db.studentMaster.filter(() => true).map((student) => (
                                    <tr key={student.enrollment_no} className="hover:bg-surface-hover/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs">{student.enrollment_no}</td>
                                        <td className="px-6 py-4 font-medium">{student.name}</td>
                                        <td className="px-6 py-4 text-foreground/70">{student.email}</td>
                                        <td className="px-6 py-4 text-primary bg-primary/5 uppercase font-semibold text-[10px] tracking-wider rounded">{student.department_id}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
