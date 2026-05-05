"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { GatePass } from "@/lib/types";
import { format } from "date-fns";
import {
    LogOut,
    Search,
    Filter,
    CheckCircle2,
    XCircle,
    Clock,
    UserSquare2,
    RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function GatekeeperDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const [passes, setPasses] = useState<GatePass[]>([]);
    const [pastPasses, setPastPasses] = useState<GatePass[]>([]);
    const [viewMode, setViewMode] = useState<"active" | "past">("active");
    const [search, setSearch] = useState("");
    const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        if (user && user.role !== "gatekeeper") {
            router.push("/");
        }
    }, [user, router]);

    const loadData = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            const now = new Date();
            const activePasses = db.gatePasses.filter(p =>
                p.status === "approved" &&
                new Date(p.valid_until) > now &&
                !p.exit_marked
            );
            setPasses(activePasses);

            const past = db.gatePasses.filter(p =>
                p.exit_marked || p.status === "rejected" || (p.status === "approved" && new Date(p.valid_until) <= now)
            );
            past.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            setPastPasses(past);

            setLastRefreshed(new Date());
            setIsRefreshing(false);
        }, 400);
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    const handleMarkExit = (id: string) => {
        db.gatePasses.update(id, { exit_marked: true });
        loadData();
    };

    const getStudentInfo = (studentId: string) => {
        const student = db.users.find(u => u.id === studentId);
        return student;
    };

    const currentPasses = viewMode === "active" ? passes : pastPasses;
    const filteredPasses = currentPasses.filter(p => {
        const s = getStudentInfo(p.student_id);
        if (!s) return false;
        const searchLower = search.toLowerCase();
        return (
            s.name.toLowerCase().includes(searchLower) ||
            (s.enrollment_no && s.enrollment_no.toLowerCase().includes(searchLower))
        );
    });

    if (!user || user.role !== "gatekeeper") return null;

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="bg-surface border-b border-border px-6 py-3.5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/12 flex items-center justify-center">
                        <UserSquare2 className="text-primary" size={18} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">E-Gate Pass System</p>
                        <h1 className="text-sm font-bold text-foreground leading-tight">Gate Checkpoint</h1>
                        <p className="text-[10px] text-foreground/50">Guard: {user.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2 text-xs text-foreground/50 mr-4">
                        <div className={clsx("w-2 h-2 rounded-full", isRefreshing ? "bg-warning animate-pulse" : "bg-success")} />
                        Live Sync (Refreshed {format(lastRefreshed, "HH:mm:ss")})
                    </div>
                    <button
                        onClick={loadData}
                        className="p-2 hover:bg-surface-hover rounded-full transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw size={20} className={clsx("text-foreground/70", isRefreshing && "animate-spin")} />
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-error hover:bg-error/10 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
                    >
                        <LogOut size={16} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                {/* Controls */}
                <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-end">
                    <div>
                        <h2 className="text-2xl font-semibold mb-1">Active Approved Passes</h2>
                        <p className="text-foreground/60 text-sm">Verify and mark students exiting the campus.</p>
                    </div>

                    <div className="flex gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-80">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search size={16} className="text-foreground/40" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name or enrollment..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full bg-surface border border-border rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                        </div>
                        <button className="flex items-center gap-2 bg-surface border border-border px-4 py-2.5 rounded-lg hover:bg-surface-hover transition-colors text-sm">
                            <Filter size={16} />
                            <span className="hidden sm:inline">Filter</span>
                        </button>
                    </div>
                </div>

                <div className="mb-6 flex gap-4 border-b border-border mt-4">
                    <button
                        onClick={() => setViewMode("active")}
                        className={clsx("pb-3 px-2 font-semibold text-sm transition-colors border-b-2", viewMode === "active" ? "border-primary text-primary" : "border-transparent text-foreground/60 hover:text-foreground")}
                    >
                        Active Approved Passes
                        <span className="ml-2 bg-success/20 text-success px-2 py-0.5 rounded-full text-xs">{passes.length}</span>
                    </button>
                    <button
                        onClick={() => setViewMode("past")}
                        className={clsx("pb-3 px-2 font-semibold text-sm transition-colors border-b-2", viewMode === "past" ? "border-primary text-primary" : "border-transparent text-foreground/60 hover:text-foreground")}
                    >
                        Past Records
                        <span className="ml-2 bg-foreground/10 text-foreground/60 px-2 py-0.5 rounded-full text-xs">{pastPasses.length}</span>
                    </button>
                </div>

                {/* Tabular View */}
                <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-surface-hover border-b border-border text-foreground/70 font-medium">
                                <tr>
                                    <th className="px-6 py-4">Student</th>
                                    <th className="px-6 py-4">Enrollment</th>
                                    <th className="px-6 py-4">Reason</th>
                                    <th className="px-6 py-4">Valid Until</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Approved By</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                <AnimatePresence>
                                    {filteredPasses.length > 0 ? (
                                        filteredPasses.map((pass) => {
                                            const student = getStudentInfo(pass.student_id);
                                            return (
                                                <motion.tr
                                                    key={pass.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                    className="hover:bg-surface-hover/50 transition-colors group"
                                                >
                                                    <td className="px-6 py-4 font-medium text-foreground">
                                                        {student?.name || "Unknown"}
                                                    </td>
                                                    <td className="px-6 py-4 text-foreground/70 font-mono text-xs">
                                                        <span className="bg-surface-hover/50 rounded px-2 py-1">
                                                            {student?.enrollment_no || "N/A"}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 max-w-[200px] truncate text-foreground/80">
                                                        {pass.reason}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-1.5 text-warning font-medium">
                                                            <Clock size={14} />
                                                            {format(new Date(pass.valid_until), "h:mm a")}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={clsx("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
                                                            pass.status === "approved" && !pass.exit_marked ? "bg-success/15 text-success" :
                                                                pass.exit_marked ? "bg-foreground/15 text-foreground" :
                                                                    "bg-error/15 text-error"
                                                        )}>
                                                            {pass.status === "approved" && !pass.exit_marked && <CheckCircle2 size={12} />}
                                                            {pass.exit_marked ? "Exit Marked" : pass.status === "approved" ? "Approved" : "Rejected"}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-xs text-foreground/70">{pass.approver_name || "Unknown"}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        {viewMode === "active" ? (
                                                            <button
                                                                onClick={() => handleMarkExit(pass.id)}
                                                                className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm hover:shadow-md"
                                                            >
                                                                Allow Exit
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs text-foreground/50 italic">Archived</span>
                                                        )}
                                                    </td>
                                                </motion.tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-foreground/50">
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <Search size={32} className="opacity-20" />
                                                    {search ? "No matches found." : "No active approved passes right now."}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
