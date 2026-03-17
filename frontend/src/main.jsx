import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const hasValidClerkKey =
  typeof PUBLISHABLE_KEY === 'string' &&
  PUBLISHABLE_KEY.trim().length > 0 &&
  !PUBLISHABLE_KEY.includes('...') &&
  !PUBLISHABLE_KEY.toLowerCase().includes('your_');

function EnvSetupBanner() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-14">
        <h1 className="text-3xl font-extrabold mb-4">Environment not configured</h1>
        <p className="text-gray-600 mb-6">
          Please set a valid <code className="px-1.5 py-0.5 rounded bg-gray-100">VITE_CLERK_PUBLISHABLE_KEY</code> in
          <code className="px-1.5 py-0.5 rounded bg-gray-100 ml-2">frontend/.env</code>.
        </p>
        <div className="rounded-xl border border-gray-200 p-4 bg-gray-50 text-sm text-gray-700 space-y-2">
          <p>Example:</p>
          <pre className="overflow-auto p-3 rounded-lg bg-white border border-gray-200">
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:5000
VITE_ADMIN_EMAIL=admin@example.com
          </pre>
          <p className="text-gray-500">
            After updating, restart the dev server.
          </p>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {hasValidClerkKey ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <App />
          <Toaster position="top-right" />
        </BrowserRouter>
      </ClerkProvider>
    ) : (
      <>
        <EnvSetupBanner />
        <Toaster position="top-right" />
      </>
    )}
  </React.StrictMode>
);
