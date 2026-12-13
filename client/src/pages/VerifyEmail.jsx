
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../services/authService';

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    const verify = async () => {
      const token = searchParams.get('token');

      if (!token) {
        if (active) {
          setStatus('error');
          setMessage('The verification link is missing its token.');
        }
        return;
      }

      try {
        const response = await verifyEmail(token);

        if (active) {
          setStatus('success');
          setMessage(
            response.message || 'Your email address has been verified successfully.'
          );
        }
      } catch (error) {
        if (active) {
          setStatus('error');
          setMessage(
            error.message || 'This verification link is invalid or has expired.'
          );
        }
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg text-center">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">
            ClientFlow
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Email verification
          </p>
        </div>

        {status === 'verifying' && (
          <>
            <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <h2 className="text-xl font-semibold text-slate-800">
              Verifying your email...
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Please wait while we verify your email address.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
              ✓
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              Email verified!
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              {message}
            </p>
            <Link
              to="/login"
              className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Continue to Login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600">
              !
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              Verification failed
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              {message}
            </p>
            <Link
              to="/login"
              className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Go to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
