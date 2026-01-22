const ADJECTIVES = ['Neon', 'Cyber', 'Sonic', 'Digital', 'Shadow', 'Crystal', 'Quantum', 'Hyper', 'Nova', 'Void'];
const NOUNS = ['Drifter', 'Runner', 'Ghost', 'Pilot', 'Wizard', 'Knight', 'Slayer', 'Seeker', 'Echo', 'Wraith'];

export function generateRandomName() {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    const num = Math.floor(Math.random() * 100);
    return `${adj}${noun}${num}`;
}
