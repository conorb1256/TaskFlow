import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiError } from '../lib/api';

type Status = 'verifying' | 'success' | 'error';

export default function VerifyPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { verifyEmail, resendVerification } = useAuth();

  const [status, setStatus] = useState<Status>('verifying');
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [resendNote, setResendNote] = useState<string | null>(null);
  const ran = useRef(false); // guard against React StrictMode double-invoke

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!token) {
      setStatus('error');
      setError('Missing verification token.');
      return;
    }
    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error');
        setError(err instanceof ApiError ? err.message : 'Verification failed.');
      });
  }, [token, verifyEmail]);

  if (status === 'success') {
    // verifyEmail established the session, so the home route is now accessible.
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md text-center">
        {status === 'verifying' && (
          <>
            <h1 className="text-2xl font-bold text-slate-800">Verifying…</h1>
            <p className="mt-3 text-sm text-slate-500">Activating your account.</p>
          </>
        )}

        {status === 'error' && (
          <>
            <h1 className="text-2xl font-bold text-slate-800">Verification failed</h1>
            <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>

            <div className="mt-6 text-left">
              <label className="block text-sm font-medium text-slate-600">
                Resend to your email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-800 outline-none focus:border-slate-500"
                />
              </label>
              <button
                onClick={async () => {
                  const res = await resendVerification(email);
                  setResendNote(res.message);
                }}
                disabled={!email}
                className="mt-3 w-full rounded-md bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
              >
                Resend verification email
              </button>
              {resendNote && <p className="mt-3 text-xs text-slate-500">{resendNote}</p>}
            </div>

            <p className="mt-4 text-sm text-slate-500">
              <Link to="/login" className="font-medium text-slate-800 hover:underline">
                Back to sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
