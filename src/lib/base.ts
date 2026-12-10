const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/nolove-cars-festival";

export function asset(path: string) {
  if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === basePath || normalized.startsWith(`${basePath}/`)) return normalized;
  return `${basePath}${normalized}`;
}

/** Page or hash URL with the GitHub Pages project prefix and a trailing slash. */
export function page(path: string) {
  if (!path) return `${basePath}/`;
  if (/^https?:/.test(path)) return path;
  const hashAt = path.indexOf("#");
  const hash = hashAt >= 0 ? path.slice(hashAt) : "";
  const beforeHash = hashAt >= 0 ? path.slice(0, hashAt) : path;
  const queryAt = beforeHash.indexOf("?");
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : "";
  let pathname = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  if (pathname !== "/" && !pathname.endsWith("/")) pathname = `${pathname}/`;
  const prefixed = pathname === "/" ? `${basePath}/` : `${basePath}${pathname}`;
  return `${prefixed}${query}${hash}`;
}
