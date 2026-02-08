import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfileView {
    bio: string;
    name: string;
    voiceSettings: string;
    selectedTier: MembershipTier;
    avatar: string;
    savedProjects: Array<ProjectMetaDataView>;
}
export interface ProjectMetaDataView {
    id: string;
    name: string;
    createdAt: bigint;
    lastModified: bigint;
}
export enum MembershipTier {
    kDiamond = "kDiamond",
    free = "free",
    kSilver = "kSilver",
    kGold = "kGold"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    executeCommand(commandId: string): Promise<string>;
    getCallerUserProfile(): Promise<UserProfileView | null>;
    getCallerUserRole(): Promise<UserRole>;
    getTierBenefits(tier: MembershipTier): Promise<string>;
    getUserProfile(user: Principal): Promise<UserProfileView | null>;
    hasFullMuteAccess(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    removeProject(projectId: string): Promise<void>;
    renameProject(projectId: string, newName: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfileView): Promise<void>;
    saveProject(project: ProjectMetaDataView): Promise<void>;
    selectMembershipTier(tier: MembershipTier): Promise<void>;
}
