"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { GatePass } from "@/lib/types";
import { format } from "date-fns";
import {
    LogOut,
    Plus,
    MapPin,
    Calendar,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock,
    UserCircle2,
    Send
} from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();

    const [myPasses, setMyPasses] = useState<GatePass[]>([]);
    const [isRequesting, setIsRequesting] = useState(false);
    const [justifications, setJustifications] = useState<Record<string, string>>({});

    // Form state
    const [reason, setReason] = useState("");
    const [emergency, setEmergency] = useState(false);
    const [selectedMentor, setSelectedMentor] = useState("");

    useEffect(() => {
        if (user && user.role !== "student") {
            router.push("/");
        }
    }, [user, router]);

    const loadData = () => {
        if (!user) return;
        const passes = db.gatePasses.filter(p => p.student_id === user.id);
        // Sort descending by creation date
        passes.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setMyPasses(passes);
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // Polling for status updates
        return () => clearInterval(interval);
    }, [user]);

    const handleJustificationSubmit = (passId: string) => {
        if (!user || !justifications[passId]?.trim()) return;

        db.justifications.add({
            id: `just_${Date.now()}`,
            gatepass_id: passId,
            message: justifications[passId],
            sender_role: 'student',
            created_at: new Date().toISOString()
        });

        setJustifications(prev => ({ ...prev, [passId]: '' }));
        loadData(); // Will reload the UI, but wait actually db is not reactive if we don't reload.
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !user.department_id || !selectedMentor) return;

        setIsRequesting(true);

        setTimeout(() => {
            const newPass: GatePass = {
                id: `gp_${Date.now()}`,
                student_id: user.id,
                department_id: user.department_id!,
                reason,
                status: "pending",
                selected_mentor_id: selectedMentor,
                created_at: new Date().toISOString(),
                valid_until: new Date(Date.now() + 3600000 * 24).toISOString(), // Dummy valid 24h
                exit_marked: false,
                emergency
            };

            db.gatePasses.add(newPass);
            loadData();
            setIsRequesting(false);
            setReason("");
            setEmergency(false);
            setSelectedMentor("");
        }, 600);
    };

    if (!user || user.role !== "student") return null;

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="bg-surface border-b border-border px-6 py-3.5 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/12 flex items-center justify-center">
                        <UserCircle2 className="text-primary" size={18} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">E-Gate Pass System</p>
                        <h1 className="text-sm font-bold text-foreground leading-tight">Hey, {user.name} 👋</h1>
                        <p className="text-[10px] text-foreground/50 font-mono">{user.enrollment_no}</p>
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

            <main className="flex-1 p-6 max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Request Form */}
                <div className="md:col-span-5 bg-surface border border-border rounded-2xl p-6 shadow-sm sticky top-20">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
                            <MapPin size={20} className="text-primary" />
                            Request Pass
                        </h2>
                        <p className="text-sm text-foreground/60">Submit a new gate pass request to your mentor.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium mb-1.5 ml-1">Reason for Leave</label>
                            <textarea
                                required
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                rows={3}
                                className="w-full bg-surface-hover border border-border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm resize-none"
                                placeholder="E.g., Medical appointment, family emergency..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1.5 ml-1">Select Mentor</label>
                            <select
                                required
                                value={selectedMentor}
                                onChange={e => setSelectedMentor(e.target.value)}
                                className="w-full bg-surface-hover border border-border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm appearance-none"
                            >
                                <option value="">-- Choose a Mentor --</option>
                                {db.users.filter(u => u.role === 'mentor').map(mentor => (
                                    <option key={mentor.id} value={mentor.id}>{mentor.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-warning/5 border border-warning/20 rounded-xl cursor-pointer hover:bg-warning/10 transition-colors"
                            onClick={() => setEmergency(!emergency)}>
                            <div className={clsx("w-5 h-5 rounded flex items-center justify-center border", emergency ? "bg-warning border-warning text-white" : "border-border")}>
                                {emergency && <CheckCircle2 size={14} />}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-warning-foreground">Emergency Request</p>
                                <p className="text-xs text-warning/80">Check this only for urgent situations</p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isRequesting || !reason.trim()}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            {isRequesting ? (
                                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Plus size={18} />
                                    Submit Request
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Status History */}
                <div className="md:col-span-7">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Calendar size={20} className="text-foreground/70" />
                        Recent Requests
                    </h2>

                    <div className="space-y-4">
                        {myPasses.length === 0 ? (
                            <div className="bg-surface border border-border border-dashed rounded-2xl p-8 text-center text-foreground/50">
                                <p>You haven't made any gate pass requests yet.</p>
                            </div>
                        ) : (
                            myPasses.map(pass => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={pass.id}
                                    className="bg-surface border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all group"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <span className={clsx(
                                            "px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5",
                                            pass.status === "approved" ? "bg-success/15 text-success" :
                                                pass.status === "rejected" ? "bg-error/15 text-error" :
                                                    "bg-warning/15 text-warning"
                                        )}>
                                            {pass.status === "approved" && <CheckCircle2 size={14} />}
                                            {pass.status === "rejected" && <XCircle size={14} />}
                                            {pass.status === "pending" && <Clock size={14} />}
                                            {pass.status === "justification_required" && <AlertCircle size={14} />}
                                            {pass.status === "justification_required" ? "Needs Justification" : pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                                        </span>
                                        <span className="text-xs text-foreground/50">
                                            {format(new Date(pass.created_at), "MMM d, h:mm a")}
                                        </span>
                                    </div>

                                    <p className="font-medium text-foreground text-sm line-clamp-2">
                                        {pass.reason}
                                    </p>

                                    {pass.emergency && (
                                        <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-error bg-error/10 px-2 py-1 rounded">
                                            <AlertCircle size={12} /> Emergency
                                        </div>
                                    )}

                                    {pass.status === "approved" && !pass.exit_marked && (
                                        <div className="mt-4 p-3 bg-surface-hover rounded-lg border border-border/50 flex justify-between items-center">
                                            <div>
                                                <p className="text-xs text-foreground/60 mb-0.5">Valid Until</p>
                                                <p className="text-sm font-semibold">{format(new Date(pass.valid_until), "h:mm a, MMM d")}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">Active Pass</p>
                                            </div>
                                        </div>
                                    )}
                                    {pass.exit_marked && (
                                        <div className="mt-4 text-xs text-foreground/50 flex items-center gap-1.5">
                                            <CheckCircle2 size={12} className="text-foreground/40" /> Exit Marked by Gatekeeper
                                        </div>
                                    )}

                                    {pass.status === "justification_required" && (
                                        <div className="mt-4 border-t border-border pt-4">
                                            <div className="text-sm font-medium text-warning mb-2 flex items-center gap-1.5">
                                                <AlertCircle size={16} /> Mentor asked for explanation
                                            </div>

                                            {db.justifications.filter(j => j.gatepass_id === pass.id).map(j => (
                                                <div key={j.id} className="bg-surface-hover/50 p-3 rounded-lg mb-3 text-sm text-foreground/80">
                                                    <span className="font-semibold text-xs text-foreground/50 block mb-1">
                                                        {j.sender_role === 'student' ? 'You' : 'Mentor'}:
                                                    </span>
                                                    {j.message}
                                                </div>
                                            ))}

                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={justifications[pass.id] || ''}
                                                    onChange={e => setJustifications(prev => ({ ...prev, [pass.id]: e.target.value }))}
                                                    placeholder="Provide justification..."
                                                    className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-warning/50 transition-all"
                                                />
                                                <button
                                                    onClick={() => handleJustificationSubmit(pass.id)}
                                                    disabled={!justifications[pass.id]?.trim()}
                                                    className="bg-warning text-warning-foreground p-2 rounded-lg hover:bg-warning/90 disabled:opacity-50 transition-colors shadow-sm"
                                                >
                                                    <Send size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
