import { describe, it, expect, beforeEach } from "vitest";
import { useUser } from "./useUser";

describe("useUser", () => {

    beforeEach(() => {
        useUser.setState({
            profile: null,
            isLoading: false,
        })
    })

    it("should have initial state", () => {
        expect(useUser.getState().profile).toBe(null);
        expect(useUser.getState().isLoading).toBe(false);
    })

    it("should fetch profile", async () => {
        await useUser.getState().fetchProfile("123")

        expect(useUser.getState().profile).toEqual({
            avatar: `https://avatar.example.com/${"123"}`,
            bio: 'Software Developer',
            location: 'Taipei, Taiwan',
        })
    })

    it("should update profile", async () => {
        await useUser.getState().fetchProfile("123")

        useUser.getState().updateProfile({
            avatar: `https://avatar.example.com/${"123"}`,
            bio: 'Software Developer',
            location: 'Taipei, Taiwan',
        })

        expect(useUser.getState().profile).toEqual({
            avatar: `https://avatar.example.com/${"123"}`,
            bio: 'Software Developer',
            location: 'Taipei, Taiwan',
        })
    })

    it("should update profile with null", async () => {

        useUser.getState().updateProfile({
            avatar: `https://avatar.example.com/${"123"}`,
            bio: 'Software Developer',
            location: 'Taipei, Taiwan',
        })

        expect(useUser.getState().profile).toEqual(null)
    })
})
