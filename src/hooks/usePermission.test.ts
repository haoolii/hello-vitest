import { describe, vi, it, expect, beforeEach } from 'vitest';
import { usePermissions } from './usePermissions';

describe("usePermissions", () => {
    beforeEach(() => {
        usePermissions.setState({
            canEdit: false,
            canDelete: false,
            canView: true,
            canShare: false
        })
    })
    it("should have initial state", () => {
        expect(usePermissions.getState().canEdit).toBe(false);
        expect(usePermissions.getState().canDelete).toBe(false);
        expect(usePermissions.getState().canView).toBe(true);
        expect(usePermissions.getState().canShare).toBe(false);
    })

    it("should update permissions", () => {
        usePermissions.getState().setPermissions({
            canEdit: true,
            canDelete: true,
        })

        expect(usePermissions.getState().canEdit).toBe(true);
        expect(usePermissions.getState().canDelete).toBe(true);
        expect(usePermissions.getState().canView).toBe(true); // 保持不變
        expect(usePermissions.getState().canShare).toBe(false); // 保持不變
    })
})