import { describe, it, expect } from 'vitest';
import { generateRandomName } from './nameGenerator';

describe('nameGenerator', () => {
    it('should generate a string', () => {
        const name = generateRandomName();
        expect(typeof name).toBe('string');
    });

    it('should contain a number', () => {
        const name = generateRandomName();
        expect(name).toMatch(/\d+/);
    });

    it('should be relatively unique', () => {
        const names = new Set();
        for (let i = 0; i < 100; i++) {
            names.add(generateRandomName());
        }
        // With 10x10x100 combinations, likelihood of collision in 100 trials is small but possible.
        // However, 50% uniqueness is guaranteed for this test.
        expect(names.size).toBeGreaterThan(50);
    });
});
