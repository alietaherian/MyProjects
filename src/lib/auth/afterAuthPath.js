export const afterAuthPath = (role, redirectUrl) => {
  const raw = String(redirectUrl || "/");
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";

  if (role !== "ADMIN" && next.startsWith("/p-admin")) return "/";
  return next;
};
