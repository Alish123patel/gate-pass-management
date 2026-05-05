export type Role = 'student' | 'mentor' | 'hod' | 'gatekeeper' | 'admin';

export type User = {
    id: string; // Internal ID
    unique_id?: string; // For faculty/staff
    enrollment_no?: string; // For students
    email?: string;
    password?: string; // Hashed password
    role: Role;
    name: string;
    semester?: string;
    createdAt: string;
    department_id?: string;
};

export type StudentMaster = {
    enrollment_no: string;
    name: string;
    email: string;
    department_id: string;
    mentor_id: string;
};

export type Department = {
    id: string;
    name: string;
    hod_id: string;
};

export type GatePassStatus = 'pending' | 'approved' | 'rejected' | 'justification_required';

export type GatePass = {
    id: string;
    student_id: string;
    department_id: string;
    reason: string;
    status: GatePassStatus;
    approver_id?: string;
    approver_name?: string; // So gatekeeper can see who approved
    selected_mentor_id?: string; // The mentor chosen by student
    created_at: string;
    valid_until: string;
    exit_marked: boolean;
    emergency: boolean;
};

export type Justification = {
    id: string;
    gatepass_id: string;
    message: string;
    sender_role: Role;
    created_at: string;
};
