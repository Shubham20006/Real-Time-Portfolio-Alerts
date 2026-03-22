import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { loginUser } from '../../services/mockDb';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [errorStatus, setErrorStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setErrorStatus('');
    try {
      const resp = await loginUser(data.email, data.password);
      login({ id: resp.id, email: resp.email, displayName: resp.displayName }, resp.token);
      toast.success('Login successful! Welcome back.');
      navigate('/');
    } catch (error) {
      setErrorStatus(error.message);
      toast.error('Login failed. ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back!"
      subtitle="Login to your account using your email and password."
      altText="Don't have an account?"
      altLink="/register"
      altLinkText="Register for free."
      quote="I started investing at the age of 11. I was late!"
      quoteAuthor="Warren Buffett"
    >
      <button className="auth-google-btn" type="button">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        LOGIN USING GOOGLE
      </button>

      <div className="auth-divider">or using email</div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {errorStatus && <div className="text-error mb-4" style={{ textAlign: 'center', fontSize: '14px' }}>{errorStatus}</div>}
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            {...register('email', { required: "Email is required" })}
            type="email"
            className="form-control"
          />
          {errors.email && <p className="text-error">{errors.email.message}</p>}
        </div>

        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">Password</label>
          <input
            {...register('password', { required: "Password is required" })}
            type="password"
            className="form-control"
          />
          {errors.password && <p className="text-error">{errors.password.message}</p>}
        </div>

        <div className="flex items-center gap-4 mb-4">
          <button 
            type="submit" 
            className="auth-submit-btn" style={{ marginBottom: 0, flex: 1 }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'LOGGING IN...' : 'LOGIN'}
          </button>
          <a href="#" style={{ fontSize: '0.875rem' }}>Lost password?</a>
        </div>
      </form>
      
      <div className="auth-footer-link mt-4" style={{marginTop: '2rem'}}>
        Don't have an account? <Link to="/register">Register for free.</Link>
      </div>
    </AuthLayout>
  );
}
