import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from './useAuth';

describe('useAuth', () => {
    beforeEach(() => {
        useAuth.setState({
            isAuthenticated: false,
            user: null
        })
    })

    it('should have initial state', () => {
        useAuth.setState({
            isAuthenticated: false,
            user: null
        })

        expect(useAuth.getState().isAuthenticated).toBe(false);
        expect(useAuth.getState().user).toBeNull();
    })

    it('should login successfully', async () => {
        useAuth.setState({
            isAuthenticated: false,
            user: null
        })

        await useAuth.getState().login("John Doe@gmail.com", "123");

        expect(useAuth.getState().isAuthenticated).toBe(true);
        expect(useAuth.getState().user).toEqual({ id: '1', name: 'John Doe', email: 'John Doe@gmail.com' });
    })


    it('should login failed', async () => {
        useAuth.setState({
            isAuthenticated: false,
            user: null
        })

        await useAuth.getState().login("John Doe@gmail.com", "");

        expect(useAuth.getState().isAuthenticated).toBe(false);
        expect(useAuth.getState().user).toBeNull();
    })

    it('should logout successfully', () => {
        useAuth.setState({
            isAuthenticated: true,
            user: { id: "1", name: "John Doe", email: "John Doe@gmail.com" },
        })

        useAuth.getState().logout();

        expect(useAuth.getState().isAuthenticated).toBe(false);
        expect(useAuth.getState().user).toBeNull();
    })
})