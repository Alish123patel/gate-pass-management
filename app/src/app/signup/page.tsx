"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UserPlus, Hash, User, Briefcase, Key, Lock, Network, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm as useReactHookForm } from "react-hook-form";
import clsx from "clsx";
import { db } from "@/lib/db";
import { Role } from "@/lib/types";
import { dataset } from "@/lib/datasetData";

const signupSchema = z.object({
    name: z.string().min(1, "Name is required"),
    identifier: z.string().min(1, "Identifier is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    branch: z.string().optional(),
    semester: z.string().optional(),
});

export default function SignupPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useReactHookForm<z.infer<typeof signupSchema>>({
        resolver: zodResolver(signupSchema)
    });

    const onSubmit = async (data: z.infer<typeof signupSchema>) => {
        if (!selectedRole) return;
        try {
            setError(null);
            await new Promise(r => setTimeout(r, 600));

            // Dataset Validation
            let datasetRecord: any = null;

            if (selectedRole === 'student') {
                datasetRecord = dataset.student.find(s => String(s.Enroll) === data.identifier);
            } else if (selectedRole === 'mentor') {
                datasetRecord = dataset.faculty.find(f => String(f.Enroll) === data.identifier);
            } else if (selectedRole === 'hod') {
                datasetRecord = dataset.hod.find(h => String(h.Enroll) === data.identifier);
            } else if (selectedRole === 'gatekeeper') {
                datasetRecord = dataset.gate.find(g => String(g.Enroll) === data.identifier);
            }

            if (!datasetRecord) {
                setError("Details not found in the university database. Please check your identifier.");
                return;
            }

            const recordName = datasetRecord.Name || datasetRecord.name;
            if (recordName && recordName.toLowerCase().trim() !== data.name.toLowerCase().trim()) {
                setError("Name mismatch. The university database shows a different name for this identifier.");
                return;
            }

            // Check if already registered
            let alreadyRegistered = false;
            if (selectedRole === 'student') {
                alreadyRegistered = !!db.users.find(u => u.role === 'student' && u.enrollment_no?.toLowerCase() === data.identifier.toLowerCase());
            } else {
                alreadyRegistered = !!db.users.find(u => u.role === selectedRole && u.unique_id?.toLowerCase() === data.identifier.toLowerCase());
            }

            if (alreadyRegistered) {
                setError("User already registered. Please login.");
                return;
            }

            // Create user
            if (selectedRole === 'student') {
                db.users.add({
                    id: `user_s${Date.now()}`,
                    enrollment_no: data.identifier,
                    role: 'student',
                    name: data.name,
                    password: data.password, // Only mocking!
                    createdAt: new Date().toISOString(),
                    department_id: data.branch || 'dept_it',
                    semester: data.semester
                });
            } else {
                db.users.add({
                    id: `user_${selectedRole}${Date.now()}`,
                    unique_id: data.identifier,
                    role: selectedRole,
                    name: data.name,
                    password: data.password,
                    createdAt: new Date().toISOString(),
                    department_id: data.branch
                });
            }

            setSuccess(true);
            setTimeout(() => {
                router.push("/login");
            }, 2000);

        } catch (err: any) {
            setError(err.message || 'Signup failed. Please try again.');
        }
    };

    if (!selectedRole) {
        return (
            <div className="flex flex-1 items-center justify-center p-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl">
                    <div className="glass p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden">
                        <h1 className="text-3xl font-bold text-center text-foreground mb-4">Registration</h1>
                        <p className="text-center text-foreground/60 mb-8">Select your role to create an account</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button onClick={() => setSelectedRole('student')} className="p-6 bg-surface border border-border rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group">
                                <User className="text-primary mb-3 bg-primary/10 p-2 rounded-lg" size={40} />
                                <h3 className="text-xl font-bold text-foreground">Student</h3>
                                <p className="text-sm text-foreground/60">Register as a student</p>
                            </button>
                            <button onClick={() => setSelectedRole('mentor')} className="p-6 bg-surface border border-border rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group">
                                <Briefcase className="text-primary mb-3 bg-primary/10 p-2 rounded-lg" size={40} />
                                <h3 className="text-xl font-bold text-foreground">Mentor / Faculty</h3>
                                <p className="text-sm text-foreground/60">Register as faculty</p>
                            </button>
                            <button onClick={() => setSelectedRole('hod')} className="p-6 bg-surface border border-border rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group">
                                <Briefcase className="text-primary mb-3 bg-primary/10 p-2 rounded-lg" size={40} />
                                <h3 className="text-xl font-bold text-foreground">HOD</h3>
                                <p className="text-sm text-foreground/60">Register as Department Head</p>
                            </button>
                            <button onClick={() => setSelectedRole('gatekeeper')} className="p-6 bg-surface border border-border rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group">
                                <Key className="text-primary mb-3 bg-primary/10 p-2 rounded-lg" size={40} />
                                <h3 className="text-xl font-bold text-foreground">Gatekeeper</h3>
                                <p className="text-sm text-foreground/60">Register as security guard</p>
                            </button>
                        </div>

                        <div className="mt-6 text-center text-sm text-foreground/60 relative z-10">
                            <p>Already have an account? <button onClick={() => router.push('/login')} className="text-primary hover:underline font-medium">Log in</button></p>
                        </div>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="flex flex-1 items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="glass p-8 rounded-3xl shadow-2xl overflow-hidden relative">
                    <button onClick={() => setSelectedRole(null)} className="absolute top-6 right-6 text-sm text-foreground/50 hover:text-foreground z-20">
                        ← Change Role
                    </button>

                    <div className="absolute top-0 left-0 p-8 opacity-5 pointer-events-none mt-10">
                        <UserPlus size={180} />
                    </div>

                    <h1 className="text-2xl font-bold text-center text-foreground mb-2 mt-6">
                        {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Registration
                    </h1>

                    {success ? (
                        <div className="text-center p-6 bg-success/10 border border-success/30 rounded-xl mt-8">
                            <ShieldCheck className="mx-auto text-success mb-3" size={32} />
                            <h3 className="font-bold text-success mb-1">Registration Successful!</h3>
                            <p className="text-sm text-foreground/70">Redirecting to login...</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 relative z-10 mt-8">
                            {error && (
                                <div className="p-3 bg-error/10 border border-error/50 rounded-lg text-error text-sm text-center">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1.5 ml-1">Full Name</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User size={18} className="text-foreground/40" />
                                    </div>
                                    <input
                                        type="text"
                                        {...register("name")}
                                        className={clsx(
                                            "w-full bg-surface-hover border border-border rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground",
                                            errors.name && "border-error focus:ring-error/50"
                                        )}
                                        placeholder="Enter your name"
                                    />
                                </div>
                                {errors.name && <p className="text-error text-xs mt-1.5 ml-1">{errors.name.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1.5 ml-1">
                                    {selectedRole === 'student' ? 'Enrollment Number' : 'Unique ID'}
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Hash size={18} className="text-foreground/40" />
                                    </div>
                                    <input
                                        type="text"
                                        {...register("identifier")}
                                        className={clsx(
                                            "w-full bg-surface-hover border border-border rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground",
                                            errors.identifier && "border-error focus:ring-error/50"
                                        )}
                                        placeholder={selectedRole === 'student' ? "e.g. 22IT101" : "e.g. FAC-001"}
                                    />
                                </div>
                                {errors.identifier && <p className="text-error text-xs mt-1.5 ml-1">{errors.identifier.message}</p>}
                            </div>

                            {(selectedRole === 'student' || selectedRole === 'mentor' || selectedRole === 'hod') && (
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1.5 ml-1">Branch / Department</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Network size={18} className="text-foreground/40" />
                                        </div>
                                        <select
                                            {...register("branch")}
                                            className="w-full bg-surface-hover border border-border rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground appearance-none"
                                        >
                                            <option value="">Select Department</option>
                                            <option value="dept_it">Information Technology</option>
                                            <option value="dept_cs">Computer Science</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {selectedRole === 'student' && (
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1.5 ml-1">Semester</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <GraduationCap size={18} className="text-foreground/40" />
                                        </div>
                                        <select
                                            {...register("semester")}
                                            className="w-full bg-surface-hover border border-border rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground appearance-none"
                                        >
                                            <option value="">Select Semester</option>
                                            <option value="1">Semester 1</option>
                                            <option value="2">Semester 2</option>
                                            <option value="3">Semester 3</option>
                                            <option value="4">Semester 4</option>
                                            <option value="5">Semester 5</option>
                                            <option value="6">Semester 6</option>
                                            <option value="7">Semester 7</option>
                                            <option value="8">Semester 8</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1.5 ml-1">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Lock size={18} className="text-foreground/40" />
                                    </div>
                                    <input
                                        type="password"
                                        {...register("password")}
                                        className={clsx(
                                            "w-full bg-surface-hover border border-border rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground",
                                            errors.password && "border-error focus:ring-error/50"
                                        )}
                                        placeholder="Min. 6 characters"
                                    />
                                </div>
                                {errors.password && <p className="text-error text-xs mt-1.5 ml-1">{errors.password.message}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-2"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Create Account</span>
                                        <UserPlus size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
