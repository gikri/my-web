
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen min-h-dvh text-center p-4 text-gray-950 bg-[#f9f9f9]">
      <h1 className="text-6xl font-semibold mb-4">404</h1>
      <h2 className="text-2xl mb-8">Page Not Found</h2>
      <p className="text-gray-600 mb-8 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <Link 
        href="/"
        className="px-6 py-3 bg-black text-white rounded-full transition-transform hover:scale-105 active:scale-95"
      >
        Back to Home
      </Link>
    </div>
  );
}
