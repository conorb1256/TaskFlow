import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AuthForm } from '../components/AuthForm';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthForm
      title="Sign in to TaskFlow"
      submitLabel="Sign in"
      onSubmit={async (email, password) => {
        await login(email, password);
        navigate('/');
      }}
      footer={
        <>
          No account?{' '}
          <Link to="/register" className="font-medium text-slate-800 hover:underline">
            Create one
          </Link>
        </>
      }
    />
  );
}
