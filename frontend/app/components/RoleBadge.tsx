export default function RoleBadge({ roles }: { roles?: string[] }) {
  if (!roles?.length) return null;

  const isAdmin = roles.includes("admin");

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        isAdmin
          ? "bg-purple-100 text-purple-800"
          : "bg-green-100 text-green-800"
      }`}
    >
      {isAdmin ? "Admin" : "User"}
    </span>
  );
}
