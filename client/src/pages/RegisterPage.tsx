import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AuthForm } from '../components/AuthForm';

export default function RegisterPage() {
  const { user, register, resendVerification } = useAuth();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resendNote, setResendNote] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/" replace />;
  }

  // After a successful registration we show a "check your inbox" screen.
  if (sentTo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md text-center">
          <h1 className="text-2xl font-bold text-slate-800">Check your email</h1>
          <p className="mt-3 text-sm text-slate-500">
            We sent a verification link to <span className="font-medium">{sentTo}</span>. Click it
            to activate your account.
          </p>
          <p className="mt-2 text-xs text-slate-400">
            (In local dev, the link is printed in the server console.)
          </p>

          <button
            onClick={async () => {
              const res = await resendVerification(sentTo);
              setResendNote(res.message);
            }}
            className="mt-6 w-full rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-100"
          >
            Resend verification email
          </button>
          {resendNote && <p className="mt-3 text-xs text-slate-500">{resendNote}</p>}

          <p className="mt-4 text-sm text-slate-500">
            <Link to="/login" className="font-medium text-slate-800 hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <AuthForm
      title="Create your TaskFlow account"
      submitLabel="Sign up"
      onSubmit={async (email, password) => {
        await register(email, password);
        setSentTo(email);
      }}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-slate-800 hover:underline">
            Sign in
          </Link>
        </>
      }
    />
  );
}
