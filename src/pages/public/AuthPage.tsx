import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, ShieldCheck, TrendingUp, ArrowLeft, Mail } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authApi, mapBackendUserToUser } from '../../services/authApi';
import { extractErrorMessage } from '../../services/apiClient';
import logo from '../../assets/logo1.png';
import './authPage.css';

type Mode = 'login' | 'signup';
type Step = 'form' | 'confirm';
type Role = 'candidate' | 'recruiter';

const trustStats = [
  { icon: Users, value: '50K+', label: 'Verified profiles' },
  { icon: ShieldCheck, value: '98.4%', label: 'AI accuracy' },
  { icon: TrendingUp, value: '600+', label: 'Companies hiring' },
];

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const setTokens = useAuthStore((state) => state.setTokens);

  const [mode, setModeState] = useState<Mode>(location.pathname === '/register' ? 'signup' : 'login');
  const [step, setStep] = useState<Step>('form');
  const [role, setRole] = useState<Role>('candidate');
  const [loading, setLoading] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('');
  const [password, setPassword] = useState('');

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const setMode = (next: Mode) => {
    setModeState(next);
    setStep('form');
    navigate(next === 'signup' ? '/register' : '/login', { replace: true });
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < otp.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const loginAndRedirect = async () => {
    const { data } = await authApi.login({ email, password });
    setTokens(data.tokens);
    const me = await authApi.me();
    const user = mapBackendUserToUser(me.data.data);
    setUser(user);
    navigate(user.role === 'recruiter' ? '/recruiter' : '/dashboard');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginAndRedirect();
      toast.success('Logged in');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.signup({
        firstName,
        lastName,
        email,
        phoneNumber,
        password,
        country,
        role: role.toUpperCase() as 'CANDIDATE' | 'RECRUITER',
      });
      toast.success('Check your email for a verification code');
      setStep('confirm');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      toast.error('Enter the 6-digit code');
      return;
    }
    setLoading(true);
    try {
      await authApi.confirmSignup({ email, code });
      await loginAndRedirect();
      toast.success('Account verified');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    try {
      await authApi.resendVerificationCode(email);
      toast.success('Code resent');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  if (mode === 'signup' && step === 'confirm') {
    return (
      <div className="spai-auth">
        <div className="page">
          <div className="side">
            <div className="side-glow" />
            <div className="side-content">
              <div className="side-logo">
                <img src={logo} alt="SkillProof AI" className="logo-img" />
              </div>
              <div className="eyebrow">Evidence-based hiring</div>
              <h2>Your next opportunity shouldn&apos;t hinge on a bullet point.</h2>
              <p>
                Join a platform where your projects, assessments, and AI reviews speak for you
                evidence recruiters can actually verify.
              </p>
              <div className="side-stats">
                {trustStats.map((stat) => (
                  <div className="side-stat" key={stat.label}>
                    <stat.icon size={16} />
                    <div>
                      <div className="side-stat-value">{stat.value}</div>
                      <div className="side-stat-label">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="form-side">
            <div className="form-box">
              <button type="button" className="back-link" onClick={() => setStep('form')}>
                <ArrowLeft size={14} /> Back
              </button>
              <div className="step-icon">
                <Mail size={20} />
              </div>
              <h1>Check your email</h1>
              <p className="sub">
                We sent a 6-digit code to <strong>{email}</strong>. Enter it below to verify your account.
              </p>
              <form onSubmit={handleConfirmSubmit}>
                <div className="otp-row">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    />
                  ))}
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify code'}
                </button>
              </form>
              <p className="resend">
                Didn&apos;t get it?{' '}
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    handleResendCode();
                  }}
                >
                  Resend code
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="spai-auth">
      <div className="page">
        <div className="side">
          <div className="side-glow" />
          <div className="side-content">
            <div className="side-logo">
              <img src={logo} alt="SkillProof AI" className="logo-img" />
            </div>
            <div className="eyebrow">Evidence-based hiring</div>
            <h2>Your next opportunity shouldn&apos;t hinge on a bullet point.</h2>
            <p>
              Join a platform where your projects, assessments, and AI reviews speak for you
              evidence recruiters can actually verify.
            </p>

            <div className="mini-card">
              <div className="mini-top">
                <div className="mini-name">Mayur Ramgir</div>
                <div className="mini-stamp">✓ verified</div>
              </div>
              <div className="mini-score">92%</div>
              <div className="mini-label">Java architecture score</div>
            </div>

            <div className="side-stats">
              {trustStats.map((stat) => (
                <div className="side-stat" key={stat.label}>
                  <stat.icon size={16} />
                  <div>
                    <div className="side-stat-value">{stat.value}</div>
                    <div className="side-stat-label">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <p className="side-trust">
              Trusted by engineering teams at CloudScale, NeoVibe, and 600+ more.
            </p>
          </div>
        </div>

        <div className="form-side">
          <div className="form-box">
            <Link to="/" className="back-link">
              <ArrowLeft size={14} /> Back to home
            </Link>
            <div className="tabs">
              <div
                className={`tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => setMode('login')}
              >
                Log in
              </div>
              <div
                className={`tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Sign up
              </div>
            </div>

            {mode === 'signup' ? (
              <div>
                <h1>Create your account</h1>
                <p className="form-sub">Tell us who you are so we can set up the right experience.</p>
                <div className="role-toggle">
                  <div
                    className={`role-opt ${role === 'candidate' ? 'active' : ''}`}
                    onClick={() => setRole('candidate')}
                  >
                    <div className="r-icon">C</div>
                    <h3>Candidate</h3>
                    <p>Prove your skills with evidence</p>
                  </div>
                  <div
                    className={`role-opt ${role === 'recruiter' ? 'active' : ''}`}
                    onClick={() => setRole('recruiter')}
                  >
                    <div className="r-icon">R</div>
                    <h3>Recruiter</h3>
                    <p>Search verified candidates</p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h1>Welcome back</h1>
                <p className="form-sub">Log in to continue building your evidence.</p>
              </div>
            )}

            <form onSubmit={mode === 'login' ? handleLoginSubmit : handleSignupSubmit}>
              {mode === 'signup' && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="fname">First name</label>
                    <input
                      type="text"
                      id="fname"
                      placeholder="Mayur"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="lname">Last name</label>
                    <input
                      type="text"
                      id="lname"
                      placeholder="Ramgir"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {mode === 'signup' && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="phone">Phone number</label>
                    <input
                      type="tel"
                      id="phone"
                      placeholder="+15551234567"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="country">Country</label>
                    <input
                      type="text"
                      id="country"
                      placeholder="USA"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {mode === 'login' && (
                <div className="row-between">
                  <label className="check">
                    <input type="checkbox" /> Stay logged in
                  </label>
                  <Link to="/forgot-password" className="link-accent">Forgot password?</Link>
                </div>
              )}

              {mode === 'signup' && (
                <label className="check" style={{ marginBottom: 22 }}>
                  <input type="checkbox" required /> I agree to the{' '}
                  <a href="#" className="link-accent">terms</a> and{' '}
                  <a href="#" className="link-accent">privacy policy</a>
                </label>
              )}

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
              </button>
            </form>

            <p className="switch-line" style={{ marginTop: 22 }}>
              <span>{mode === 'login' ? "Don't have an account?" : 'Already have an account?'}</span>{' '}
              <a
                href="#"
                className="link-accent"
                onClick={(e) => {
                  e.preventDefault();
                  setMode(mode === 'login' ? 'signup' : 'login');
                }}
              >
                {mode === 'login' ? 'Sign up' : 'Log in'}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
