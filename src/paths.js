const rawBase = import.meta.env.BASE_URL || '/';
export const BASE_PATH = rawBase === '/' ? '' : rawBase.replace(/\/$/, '');

export function withBase(path) {
  if (!path.startsWith('/')) return path;
  return `${BASE_PATH}${path}`;
}

export function stripBase(pathname) {
  let stripped = pathname || '/';
  if (BASE_PATH && (stripped === BASE_PATH || stripped.startsWith(`${BASE_PATH}/`))) {
    stripped = stripped.slice(BASE_PATH.length) || '/';
  }
  if (stripped.length > 1 && stripped.endsWith('/')) {
    stripped = stripped.slice(0, -1);
  }
  return stripped;
}
