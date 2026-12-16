export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    if (!path || typeof path !== 'string') return '/';
    return path.startsWith('/') ? path : `/${path}`;
  } catch {
    return '/';
  }
}
