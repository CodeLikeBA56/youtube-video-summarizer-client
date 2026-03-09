import React, { useEffect } from 'react';
import { useMachine } from '@xstate/react';
import { useNavigate } from 'react-router-dom';
import { signupMachine } from './signupMachine';
import { useAppDispatch } from '../../store/hooks';
import { setAuthenticated } from '../../store/features/AuthReducer';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card';
import { toast } from 'sonner';

const SignUp: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [state, send] = useMachine(signupMachine.provide({
    actions: {
      onSuccess: ({ event }: any) => {
        const response = event.output;
        toast.success(response.message || 'Registration successful!');
        // Dispatch to Redux — PersistGate will persist via chrome.storage.local
        dispatch(setAuthenticated({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        }));
        navigate('/welcome');
      }
    }
  }));

  const { name, email, password, error } = state.context;
  const isSubmitting = state.value === 'submitting';
  const isSuccess = state.value === 'success';

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send({ type: 'SUBMIT' });
  };

  return (
    <div className="p-5 flex flex-col justify-center min-h-full">
      <Card className="w-full bg-transparent ring-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-[22px] font-bold text-gray-900">Create account</CardTitle>
          <CardDescription className="text-gray-500 text-sm">
            Enter your details to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-gray-700 font-medium">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => send({ type: 'CHANGE', field: 'name', value: e.target.value })}
                disabled={isSubmitting || isSuccess}
                className="bg-white h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => send({ type: 'CHANGE', field: 'email', value: e.target.value })}
                disabled={isSubmitting || isSuccess}
                className="bg-white h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => send({ type: 'CHANGE', field: 'password', value: e.target.value })}
                disabled={isSubmitting || isSuccess}
                className="bg-white h-10 text-sm"
              />
            </div>

            <Button
              type="submit"
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white h-10 font-medium"
              disabled={isSubmitting || isSuccess}
            >
              {isSubmitting ? 'Creating account...' : 'Sign Up'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-gray-500 border-t-0 p-0">
          Already have an account?
          <Button
            type="button"
            onClick={() => navigate('/sign-in')}
            className="text-blue-600 hover:underline font-medium cursor-pointer"
            variant="link"
          >
            Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default SignUp;
