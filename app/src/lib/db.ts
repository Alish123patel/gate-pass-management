import { User, StudentMaster, Department, GatePass, Justification } from './types';

// Initial Mock Dataset for MVP

export let studentMasterData: StudentMaster[] = [
    { enrollment_no: '22IT101', name: 'Alish Patel', email: 'alish.p@college.edu', department_id: 'dept_it', mentor_id: 'user_m1' },
    { enrollment_no: '22IT102', name: 'Rahul Shah', email: 'rahul.s@college.edu', department_id: 'dept_it', mentor_id: 'user_m1' },
    { enrollment_no: '22CS201', name: 'Neha Gupta', email: 'neha.g@college.edu', department_id: 'dept_cs', mentor_id: 'user_m2' },
];

export let departmentsData: Department[] = [
    { id: 'dept_it', name: 'Information Technology', hod_id: 'user_h1' },
    { id: 'dept_cs', name: 'Computer Science', hod_id: 'user_h2' },
];

import { dataset } from './datasetData';

// Initial preloaded users (mentors, hod, gatekeeper, students)
export let usersData: User[] = [
    { id: 'user_admin1', unique_id: 'ADM-001', email: 'admin@college.edu', role: 'admin', name: 'System Admin', createdAt: new Date().toISOString() },
    ...dataset.faculty.map((f, i) => ({
        id: `user_m_ds_${i}`,
        unique_id: String(f.Enroll),
        email: `mentor${f.Enroll}@college.edu`,
        role: 'mentor' as const,
        name: f.Name,
        password: String(f.Password),
        createdAt: new Date().toISOString(),
        department_id: `dept_${f.Branch?.toLowerCase() || 'it'}`
    })),
    ...dataset.student.map((s, i) => ({
        id: `user_s_ds_${i}`,
        enrollment_no: String(s.Enroll),
        email: `student${s.Enroll}@college.edu`,
        role: 'student' as const,
        name: s.Name,
        password: String(s.Password),
        semester: String(s.Sem || ''),
        createdAt: new Date().toISOString(),
        department_id: `dept_${s.Branch?.toLowerCase() || 'it'}`
    })),
    ...dataset.hod.map((h, i) => ({
        id: `user_h_ds_${i}`,
        unique_id: String(h.Enroll),
        email: `hod${h.Enroll}@college.edu`,
        role: 'hod' as const,
        name: h.name,
        password: String(h.password),
        createdAt: new Date().toISOString(),
        department_id: 'dept_it' // Default or extracted manually
    })),
    ...dataset.gate.map((g, i) => ({
        id: `user_gate_ds_${i}`,
        unique_id: String(g.Enroll),
        email: `gate${g.Enroll}@college.edu`,
        role: 'gatekeeper' as const,
        name: g.Name,
        password: String(g.Password),
        createdAt: new Date().toISOString()
    }))
];

export let gatePassesData: GatePass[] = [
    {
        id: 'gp_1',
        student_id: 'user_s1',
        department_id: 'dept_it',
        reason: 'Medical checkup',
        status: 'approved',
        approver_id: 'user_m1',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        valid_until: new Date(Date.now() + 3600000 * 5).toISOString(),
        exit_marked: false,
        emergency: false
    }
];

export let justificationsData: Justification[] = [];

// Helper functions to interact with data
export const db = {
    users: {
        find: (predicate: (u: User) => boolean) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_users');
                if (stored) usersData = JSON.parse(stored);
            }
            return usersData.find(predicate);
        },
        filter: (predicate: (u: User) => boolean) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_users');
                if (stored) usersData = JSON.parse(stored);
            }
            return usersData.filter(predicate);
        },
        add: (u: User) => {
            usersData.push(u);
            if (typeof window !== 'undefined') localStorage.setItem('mock_users', JSON.stringify(usersData));
        },
    },
    studentMaster: {
        find: (predicate: (s: StudentMaster) => boolean) => studentMasterData.find(predicate),
    },
    departments: {
        find: (predicate: (d: Department) => boolean) => departmentsData.find(predicate),
    },
    gatePasses: {
        find: (predicate: (g: GatePass) => boolean) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_gp');
                if (stored) gatePassesData = JSON.parse(stored);
            }
            return gatePassesData.find(predicate);
        },
        filter: (predicate: (g: GatePass) => boolean) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_gp');
                if (stored) gatePassesData = JSON.parse(stored);
            }
            return gatePassesData.filter(predicate);
        },
        add: (g: GatePass) => {
            gatePassesData.push(g);
            if (typeof window !== 'undefined') localStorage.setItem('mock_gp', JSON.stringify(gatePassesData));
        },
        update: (id: string, updates: Partial<GatePass>) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_gp');
                if (stored) gatePassesData = JSON.parse(stored);
            }
            const idx = gatePassesData.findIndex(g => g.id === id);
            if (idx !== -1) {
                gatePassesData[idx] = { ...gatePassesData[idx], ...updates };
                if (typeof window !== 'undefined') localStorage.setItem('mock_gp', JSON.stringify(gatePassesData));
            }
        }
    },
    justifications: {
        filter: (predicate: (j: Justification) => boolean) => {
            if (typeof window !== 'undefined') {
                const stored = localStorage.getItem('mock_just');
                if (stored) justificationsData = JSON.parse(stored);
            }
            return justificationsData.filter(predicate);
        },
        add: (j: Justification) => {
            justificationsData.push(j);
            if (typeof window !== 'undefined') localStorage.setItem('mock_just', JSON.stringify(justificationsData));
        },
    }
};
