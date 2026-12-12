import { type UserRole } from '../models/user.model.js';
export interface SafeUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}
export interface AuthResult {
    user: SafeUser;
    token: string;
}
export declare function signToken(userId: string, role: UserRole): string;
export declare function registerUser(name: string, email: string, password: string): Promise<AuthResult>;
export declare function loginUser(email: string, password: string): Promise<AuthResult>;
//# sourceMappingURL=auth.service.d.ts.map