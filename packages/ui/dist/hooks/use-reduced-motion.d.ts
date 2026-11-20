/**
 * Reactively tracks the user's `prefers-reduced-motion` media query.
 * SSR-safe: returns `false` on the server and hydrates correctly on the client.
 */
export declare function useReducedMotion(): boolean;
