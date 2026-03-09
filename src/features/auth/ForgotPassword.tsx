import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    // TODO: wire up forgot-password API endpoint when available
    await new Promise((res) => setTimeout(res, 1000));
    setIsLoading(false);
    setSent(true);
    toast.success('If that email exists, a reset link has been sent.');
  };

  return (
    <div className="p-5 flex flex-col justify-center min-h-full">
      <Card className="w-full bg-transparent ring-0">
        <CardHeader className="pb-4">
          <button
            type="button"
            onClick={() => navigate('/sign-in')}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 mb-2 cursor-pointer w-fit"
          >
            <ArrowLeft size={13} /> Back to login
          </button>
          <CardTitle className="text-[22px] font-bold text-gray-900">Forgot password?</CardTitle>
          <CardDescription className="text-gray-500 text-sm">
            Enter your email and we'll send you a reset link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="rounded-lg bg-green-50 border border-green-100 p-4 text-sm text-green-700 text-center">
              Check your inbox for a password reset link.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email" className="text-gray-700 font-medium">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="bg-white h-10 text-sm"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 font-medium"
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-gray-500 border-t-0 p-0">
          Remembered it?&nbsp;
          <Button
            type="button"
            variant={"link"}
            onClick={() => navigate('/sign-in')}
            className="text-blue-600 hover:underline font-medium cursor-pointer"
          >
            Sign In
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ForgotPassword;
