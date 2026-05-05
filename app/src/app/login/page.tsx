"use client";

import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, KeyRound, User, Briefcase, Key, ArrowLeft, GraduationCap, DoorOpen } from "lucide-react";
import { motion } from "framer-motion";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm as useReactHookForm } from "react-hook-form";
import clsx from "clsx";
import { Role } from "@/lib/types";

const loginSchema = z.object({
    identifier: z.string().min(1, "Identifier is required"),
    password: z.string().min(1, "Password is required"),
});

const roles = [
    { key: "student" as Role, label: "Student", sub: "Log in with Enrollment No.", icon: GraduationCap },
    { key: "mentor" as Role, label: "Mentor / Faculty", sub: "Log in with Unique ID", icon: Briefcase },
    { key: "hod" as Role, label: "HOD", sub: "Log in with Unique ID", icon: Briefcase },
    { key: "gatekeeper" as Role, label: "Gatekeeper", sub: "Log in with Unique ID", icon: DoorOpen },
];

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useReactHookForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = async (data: z.infer<typeof loginSchema>) => {
        if (!selectedRole) return;
        try {
            setError(null);
            await new Promise(r => setTimeout(r, 600));
            login(selectedRole, data.identifier, data.password);
            router.push("/");
        } catch (err: any) {
            setError(err.message || "Login failed. Please verify your credentials.");
        }
    };

    if (!selectedRole) {
        return (
            <div className="flex flex-1 items-center justify-center p-6 min-h-screen bg-background">
                {/* Decorative blobs */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/8 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
                </div>

                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-2xl relative z-10">
                    {/* Brand header */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/12 mb-5 border border-primary/20">
                            <ShieldCheck size={32} className="text-primary" />
                        </div>
                        <h1 className="text-4xl font-black text-foreground mb-2 tracking-tight">E-Gate Pass System</h1>
                        <p className="text-foreground/55 text-base leading-relaxed max-w-sm mx-auto">
                            Digitise the gate pass lifecycle — from request to approval to verification.
                        </p>
                    </div>

                    <div className="bg-surface rounded-3xl border border-border shadow-lg p-8">
                        <p className="text-sm font-semibold text-foreground/50 uppercase tracking-widest mb-5 text-center">Select your role to continue</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {roles.map(({ key, label, sub, icon: Icon }) => (
                                <button
                                    key={key}
                                    onClick={() => setSelectedRole(key)}
                                    className="group p-5 bg-background border border-border rounded-2xl hover:border-primary/50 hover:bg-surface-hover text-left transition-all hover:shadow-md"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                                        <Icon size={20} className="text-primary" />
                                    </div>
                                    <h3 className="text-base font-bold text-foreground mb-0.5">{label}</h3>
                                    <p className="text-xs text-foreground/50">{sub}</p>
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-border">
                            <p className="text-center text-xs text-foreground/40 mb-2 font-medium uppercase tracking-wider">Demo Credentials</p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-foreground/55">
                                <span className="bg-background rounded-lg px-3 py-2 border border-border">Student: <strong className="text-foreground">1</strong> / <strong className="text-foreground">123</strong></span>
                                <span className="bg-background rounded-lg px-3 py-2 border border-border">Mentor: <strong className="text-foreground">11</strong> / <strong className="text-foreground">111</strong></span>
                                <span className="bg-background rounded-lg px-3 py-2 border border-border">HOD: <strong className="text-foreground">1111</strong> / <strong className="text-foreground">343</strong></span>
                                <span className="bg-background rounded-lg px-3 py-2 border border-border">Gate: <strong className="text-foreground">333</strong> / <strong className="text-foreground">108</strong></span>
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-xs text-foreground/35 mt-6">
                        New user?{" "}
                        <button onClick={() => router.push("/signup")} className="text-primary hover:underline font-semibold">Register here</button>
                    </p>
                </motion.div>
            </div>
        );
    }

    const roleInfo = roles.find(r => r.key === selectedRole)!;

    return (
        <div className="flex flex-1 items-center justify-center p-6 min-h-screen bg-background">
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/8 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Brand */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/12 mb-4 border border-primary/20">
                        <ShieldCheck size={28} className="text-primary" />
                    </div>
                    <h1 className="text-3xl font-black text-foreground tracking-tight">E-Gate Pass System</h1>
                    <p className="text-foreground/50 text-sm mt-1">Secure institutional access management</p>
                </div>

                <div className="bg-surface rounded-3xl border border-border shadow-lg p-8">
                    <button
                        onClick={() => setSelectedRole(null)}
                        className="flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground mb-6 -mt-1"
                    >
                        <ArrowLeft size={15} /> Change role
                    </button>

                    <div className="flex items-center gap-3 mb-6 p-3 bg-background rounded-xl border border-border">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                            <roleInfo.icon size={18} className="text-primary" />
                        </div>
                        <div>
                            <p className="text-xs text-foreground/45 uppercase tracking-widest font-medium">Signing in as</p>
                            <p className="text-sm font-bold text-foreground">{roleInfo.label}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {error && (
                            <div className="p-3 bg-error/10 border border-error/30 rounded-xl text-error text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-foreground/70 mb-1.5">
                                {selectedRole === "student" ? "Enrollment Number" : "Unique ID"}
                            </label>
                            <div className="relative">
                                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/35" />
                                <input
                                    type="text"
                                    {...register("identifier")}
                                    className={clsx(
                                        "w-full rounded-xl py-3 pl-10 pr-4 text-sm transition-all",
                                        errors.identifier && "border-error!"
                                    )}
                                    placeholder={selectedRole === "student" ? "e.g. 22IT101" : "e.g. FAC-IT-01"}
                                />
                            </div>
                            {errors.identifier && <p className="text-error text-xs mt-1.5">{errors.identifier.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-foreground/70 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/35" />
                                <input
                                    type="password"
                                    {...register("password")}
                                    className="w-full rounded-xl py-3 pl-10 pr-4 text-sm transition-all"
                                    placeholder="Enter your password"
                                />
                            </div>
                            {errors.password && <p className="text-error text-xs mt-1.5">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-2"
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Sign In</span>
                                    <KeyRound size={16} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
