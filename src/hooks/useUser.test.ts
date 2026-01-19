import { describe, it, expect } from "vitest";
import { useUser } from "./useUser";

describe("useUser", () => {

    it("should have initial state", () => {
        expect(useUser.getState().profile).toBe(null);
    })

    it("should update profile", async () => {
        await useUser.getState().fetchProfile("123")

        expect(useUser.getState().profile).toEqual({
            avatar: `https://avatar.example.com/${"123"}`,
            bio: 'Software Developer',
            location: 'Taipei, Taiwan',
        })
    })
})
