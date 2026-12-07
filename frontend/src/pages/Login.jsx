import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import api from '../utils/api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Clean up any legacy saved credentials for privacy and security
    localStorage.removeItem('skillmatch_remember_me');
    localStorage.removeItem('skillmatch_remembered_email');
    localStorage.removeItem('skillmatch_remembered_password');
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setErrors({});
      try {
        const response = await api.post('/auth/login', {
          email: formData.email.trim(),
          password: formData.password
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // Never store passwords in localStorage
        if (rememberMe) {
          localStorage.setItem('skillmatch_remember_me', 'true');
        } else {
          localStorage.removeItem('skillmatch_remember_me');
        }

        navigate(location.state?.returnTo || '/dashboard');
      } catch (err) {
        if (!err.response) {
          setErrors({
            auth: 'Cannot connect to backend server',
            authDesc: 'Unable to reach the backend API. If you are viewing the live demo on GitHub Pages, the Spring Boot backend is not hosted online. Please run the project locally or deploy the backend to a cloud host (Render/Railway).'
          });
          return;
        }
        const errMsg = err.response?.data?.message || 'Login failed. Please check your credentials.';
        const lower = errMsg.toLowerCase();

        if (lower.includes('password')) {
          setErrors({ 
            password: 'Incorrect password',
            auth: 'Incorrect password',
            authDesc: 'The password you entered is incorrect. Please try again or use "Forgot password?" below.'
          });
        } else if (lower.includes('account') || lower.includes('not found') || lower.includes('email')) {
          setErrors({ 
            email: 'No account found with this email',
            auth: 'No account found',
            authDesc: 'No account is registered with this email address. Please check your spelling or register a new account.'
          });
        } else {
          setErrors({ 
            auth: errMsg,
            authDesc: 'Please verify your credentials and try again.'
          });
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Card className="shadow-[0_20px_50px_-12px_rgba(79,70,229,0.12)] border border-slate-200/90 rounded-2xl relative bg-white">
      <CardHeader className="space-y-1 pb-6">
        <CardTitle className="text-2xl font-bold text-center">Welcome back</CardTitle>
        <CardDescription className="text-center">
          Enter your email and password to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        
        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off" data-lpignore="true">
          <Input
            label="Email"
            name="account_user_id"
            type="text"
            inputMode="email"
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
            placeholder="Enter your email"
            leftIcon={<Mail className="h-4 w-4" />}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
          />
          
          <div className="space-y-1.5">
            <Input
              label="Password"
              name="account_security_key"
              type="text"
              className={showPassword ? "secure-text-none" : "secure-text-disc"}
              style={{ WebkitTextSecurity: showPassword ? 'none' : 'disc' }}
              autoComplete="off"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              placeholder="Enter your password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password}
            />
          </div>

          {/* Clean Error Box */}
          {errors.auth && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs flex items-start gap-2.5 text-rose-800 animate-in fade-in">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-900">{errors.auth}</p>
                {errors.authDesc && (
                  <p className="text-rose-600 mt-0.5 leading-relaxed">{errors.authDesc}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700 cursor-pointer">
                Remember me
              </label>
            </div>
          </div>

          <Button type="submit" className="w-full mt-6" isLoading={isLoading}>
            Sign in
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <NavLink to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
            Register now
          </NavLink>
        </div>
      </CardContent>
    </Card>
  );
};

export default Login;
