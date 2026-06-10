import RoleBadge from "./RoleBadge";

interface UserCardProps {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  roles?: string[];
}

export default function UserCard({ name, email, image, roles }: UserCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 flex items-center space-x-4">
      {image ? (
        <img
          src={image}
          alt={name || "User"}
          className="w-16 h-16 rounded-full"
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold">
          {(name || email || "U")[0].toUpperCase()}
        </div>
      )}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">{name || "Unknown User"}</h3>
        <p className="text-gray-600 text-sm">{email}</p>
        <div className="mt-1">
          <RoleBadge roles={roles} />
        </div>
      </div>
    </div>
  );
}
