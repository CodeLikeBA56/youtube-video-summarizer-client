import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logoutThunk } from '../../store/features/AuthReducer';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';

const Welcome: React.FC = () => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    navigate('/login');
  };

  return (
    <div className="p-5 flex flex-col justify-center min-h-full">
      <Card className="w-full ring-0 bg-transparent">
        <CardHeader className="pb-4">
          <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-bold mx-auto mb-3">
            {(user?.name?.[0] ?? 'U').toUpperCase()}
          </div>
          <CardTitle className="text-[22px] font-bold text-gray-900 text-center">
            Welcome, {user?.name ?? 'User'}!
          </CardTitle>
          <CardDescription className="text-center text-gray-500 text-sm">
            You're all set. More features coming soon.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg bg-gray-50 border border-gray-100 p-4">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Email</p>
            <p className="text-gray-800 text-sm font-medium">{user?.email}</p>
          </div>
          <div className="rounded-lg bg-gray-50 border border-gray-100 p-4 text-center text-sm text-gray-500">
            YouTube summary features coming soon… 🚀
          </div>
        </CardContent>
        <CardFooter className='border-t-0'>
          <Button
            variant="outline"
            className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200 h-10"
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Welcome;
