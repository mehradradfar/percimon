/** Prefix for files in /public when the CMS is served under a sub-path (e.g. /cms on Vercel). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE}${path}`;
export const img = (name: string) => asset(`/img/${name}.jpg`);
