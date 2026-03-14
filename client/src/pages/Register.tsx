import { useState, FormEvent, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useNavigate } from 'react-router-dom';
import API from '@/api/axiosConfig';
import { useAppDispatch } from '@/features/store';
import { setCredentials } from '@/features/auth/authSlice';
import { fetchCart } from '@/features/cart/cartSlice';
import { getErrorMessage } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const Register = () => {
  // --- UI State to switch between forms ---
  const [isOtpSent, setIsOtpSent] = useState(false);

  // --- Form States ---
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState(''); // New state for OTP
  
  // --- Helper States ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // --- Resend Timer States ---
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // --- Hooks ---
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  // --- Timer Effect ---
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isOtpSent && timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOtpSent, timer]);

  // --- Handlers ---
  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    setLoading(true);
    setError('');

    try {
      const { data } = await API.post('/auth/register', { name, email, password });
      toast({ title: "OTP Sent!", description: data.message });
      setIsOtpSent(true);
      setTimer(60);
      setCanResend(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await API.post('/auth/verify-otp', { email, otp });
      dispatch(setCredentials(data));
      dispatch(fetchCart());
      toast({ title: "Verification Successful", description: 'Welcome to BloomCare!' });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  
  const handleResendOtp = async () => {
    if (!canResend) return;
    try {
        await API.post('/auth/resend-otp', { email });
        toast({ title: 'OTP Resent', description: 'A new OTP has been sent.' });
        setTimer(60);
        setCanResend(false);
    } catch (err) {
        setError(getErrorMessage(err));
    }
  };


  return (
    <div className="container mx-auto flex items-center justify-center py-12">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">
            {isOtpSent ? 'Verify Your Account' : 'Create an Account'}
          </CardTitle>
          <CardDescription>
            {isOtpSent ? `Enter the 6-digit code sent to ${email}` : 'Join Ten Hours for a better experience'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</div>}

          {isOtpSent ? (
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              <div>
                <Label htmlFor="otp">One-Time Password (OTP)</Label>
                <Input
                  id="otp"
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength={6}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Verifying...' : 'Verify & Sign Up'}
              </Button>
              <div className="text-center text-sm">
                <p className="text-muted-foreground">Didn't receive the code?</p>
                <Button type="button" variant="link" onClick={handleResendOtp} disabled={!canResend} className="text-pink-600">
                  {canResend ? 'Resend OTP' : `Resend in ${timer}s`}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <div className="grid w-full items-center gap-4">
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <div className='relative'>
                    <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="pr-10"/>
                    <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3" onClick={() => setShowPassword(prev => !prev)}>
                        {showPassword ? <EyeOff className="h-5 w-5 text-gray-500" /> : <Eye className="h-5 w-5 text-gray-500" />}
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                     <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="pr-10"/>
                     <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-full px-3" onClick={() => setShowConfirmPassword(prev => !prev)}>
                         {showConfirmPassword ? <EyeOff className="h-5 w-5 text-gray-500" /> : <Eye className="h-5 w-5 text-gray-500" />}
                     </Button>
                  </div>
                </div>
              </div>
              <Button type="submit" className="w-full mt-6" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                {loading ? 'Sending OTP...' : 'Continue'}
              </Button>
            </form>
          )}

          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="underline text-pink-600">
              Log in here
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;