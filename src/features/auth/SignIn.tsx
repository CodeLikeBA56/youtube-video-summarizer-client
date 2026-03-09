import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card';
import { toast } from 'sonner';
import { useAppDispatch } from '../../store/hooks';
import { setAuthenticated } from '../../store/features/AuthReducer';
import { SignInWithEmailAndPassword } from '../../services/auth.service';

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await SignInWithEmailAndPassword({ email, password });
      dispatch(setAuthenticated({
        user: response.user,
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      }));
      toast.success('Welcome back!');
      navigate('/welcome');
    } catch (err: any) {
      console.log(err)
      toast.error(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-5 flex flex-col justify-center min-h-full">
      <Card className="w-full bg-transparent ring-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-[22px] font-bold text-gray-900">Welcome back</CardTitle>
          <CardDescription className="text-gray-500 text-sm">
            Sign in to access your summaries.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="bg-white h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-xs text-blue-600 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="bg-white h-10 text-sm"
              />
            </div>

            <Button
              type="submit"
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white h-10 font-medium"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-gray-500 border-t-0 p-0">
          Don't have an account?
          <Button
            type="button"
            variant={"link"}
            onClick={() => navigate('/sign-up')}
            className="text-blue-600 hover:underline font-medium cursor-pointer"
          >
            Sign Up
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default SignIn;
