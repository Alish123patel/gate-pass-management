"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { GatePass } from "@/lib/types";
import { format } from "date-fns";
import {
    LogOut,
    Check,
    X,
    MessageSquareWarning,
    Clock,
    Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function ApprovalsDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const [requests, setRequests] = useState<GatePass[]>([]);
    const [pastRequests, setPastRequests] = useState<GatePass[]>([]);
    const [viewMode, setViewMode] = useState<"pending" | "past">("pending");

    useEffect(() => {
        if (user && !["mentor", "hod"].includes(user.role)) {
            router.push("/");
        }
    }, [user, router]);

    const loadData = () => {
        if (!user) return;

        // Approvers see requests based on role
        const pending = db.gatePasses.filter(pass => {
            if (pass.status !== "pending" && pass.status !== "justification_required") return false;
            if (user.role === 'hod') return true; // HOD sees all pending requests in this demo
            if (user.role === 'mentor' && pass.selected_mentor_id === user.id) return true;
            return false;
        });
        pending.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        setRequests(pending);

        const past = db.gatePasses.filter(pass => {
            if (pass.status === "pending" || pass.status === "justification_required") return false;
            if (user.role === 'hod') return true;
            if (user.role === 'mentor' && pass.selected_mentor_id === user.id) return true;
            return false;
        });
        past.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setPastRequests(past);
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000);
        return () => clearInterval(interval);
    }, [user]);

    const handleAction = (id: string, action: "approved" | "rejected" | "justification_required") => {
        if (!user) return;
        db.gatePasses.update(id, {
            status: action,
            approver_id: user.id,
            approver_name: user.name
        });
        loadData();
    };

    const getStudentInfo = (studentId: string) => {
        return db.users.find(u => u.id === studentId);
    };

    if (!user || !["mentor", "hod"].includes(user.role)) return null;

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="bg-surface border-b border-border px-6 py-3.5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/12 flex items-center justify-center">
                        <Briefcase className="text-primary" size={18} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">E-Gate Pass System</p>
                        <h1 className="text-sm font-bold text-foreground leading-tight">Approval Dashboard</h1>
                        <p className="text-[10px] text-foreground/50">{user.name} ({user.role.toUpperCase()})</p>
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

            <main className="flex-1 p-6 max-w-5xl mx-auto w-full">
                <div className="mb-6 flex gap-4 border-b border-border">
                    <button
                        onClick={() => setViewMode("pending")}
                        className={clsx("pb-3 px-2 font-semibold text-sm transition-colors border-b-2", viewMode === "pending" ? "border-primary text-primary" : "border-transparent text-foreground/60 hover:text-foreground")}
                    >
                        Pending Requests
                        <span className="ml-2 bg-warning/20 text-warning px-2 py-0.5 rounded-full text-xs">{requests.length}</span>
                    </button>
                    <button
                        onClick={() => setViewMode("past")}
                        className={clsx("pb-3 px-2 font-semibold text-sm transition-colors border-b-2", viewMode === "past" ? "border-primary text-primary" : "border-transparent text-foreground/60 hover:text-foreground")}
                    >
                        Past Records
                        <span className="ml-2 bg-foreground/10 text-foreground/60 px-2 py-0.5 rounded-full text-xs">{pastRequests.length}</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AnimatePresence>
                        {(viewMode === "pending" ? requests : pastRequests).length === 0 ? (
                            <div className="col-span-full py-12 text-center text-foreground/50 glass rounded-2xl border border-border border-dashed">
                                <Check className="mx-auto mb-4 opacity-30" size={48} />
                                <p className="text-lg">{viewMode === "pending" ? "All caught up!" : "No past records found."}</p>
                                <p className="text-sm">{viewMode === "pending" ? "No pending requests at the moment." : "Approved/Rejected passes will appear here."}</p>
                            </div>
                        ) : (
                            (viewMode === "pending" ? requests : pastRequests).map(req => {
                                const student = getStudentInfo(req.student_id);
                                return (
                                    <motion.div
                                        key={req.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col relative overflow-hidden"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="font-bold text-lg">{student?.name || "Unknown"}</h3>
                                                <p className="text-xs text-foreground/50 font-mono mt-0.5">{student?.enrollment_no}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-foreground/50 flex items-center gap-1 justify-end">
                                                    <Clock size={12} /> {format(new Date(req.created_at), "h:mm a")}
                                                </p>
                                                <span className={clsx(
                                                    "mt-1.5 inline-block px-2 text-[10px] font-bold uppercase rounded-full",
                                                    req.status === "approved" ? "bg-success/20 text-success" :
                                                        req.status === "rejected" ? "bg-error/20 text-error" :
                                                            "bg-warning/20 text-warning"
                                                )}>
                                                    {req.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="bg-surface-hover p-4 rounded-xl mb-4 border border-border/50 flex-1">
                                            <p className="text-sm text-foreground/80 leading-relaxed font-medium">"{req.reason}"</p>
                                        </div>

                                        {viewMode === "pending" && (
                                            <div className="flex gap-2 mt-auto">
                                                <button
                                                    onClick={() => handleAction(req.id, "approved")}
                                                    className="flex-1 bg-success hover:bg-success/90 text-success-foreground py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-1.5"
                                                >
                                                    <Check size={16} /> Approve
                                                </button>
                                                <button
                                                    onClick={() => handleAction(req.id, "rejected")}
                                                    className="flex-1 bg-surface border border-border hover:bg-error/10 hover:text-error hover:border-error/30 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5"
                                                >
                                                    <X size={16} /> Reject
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
