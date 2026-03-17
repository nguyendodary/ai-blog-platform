import { useUser, RedirectToSignIn } from '@clerk/clerk-react';

// Protect routes that require admin access
export default function AdminRoute({ children }) {
  const { isLoaded, isSignedIn, user } = useUser();

  if (!isLoaded) return <div className="flex justify-center items-center h-64">Loading...</div>;
  if (!isSignedIn) return <RedirectToSignIn />;

  const isAdmin = user?.primaryEmailAddress?.emailAddress === import.meta.env.VITE_ADMIN_EMAIL;
  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-2xl font-bold text-red-500">403 — Forbidden</p>
        <p className="text-gray-500">You don't have admin access.</p>
      </div>
    );
  }

  return children;
}
