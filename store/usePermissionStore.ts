import { create } from 'zustand';

interface PermissionState {
  permissions: Record<string, boolean>;
  setPermissions: (permissions: Record<string, boolean>) => void;
  hasAccess: (moduleKey: string) => boolean;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  permissions: {},
  setPermissions: (permissions) => set({ permissions }),
  hasAccess: (moduleKey) => Boolean(get().permissions[moduleKey]),
}));
