'use client';

import { Provider } from 'react-redux';
import { store } from '@/store';
import { setTokenRefreshCallback } from '@/lib/api';
import api from '@/lib/api';
import { useDispatch } from 'react-redux';
import { setUser, setToken } from '@/store/authSlice';
import { useEffect } from 'react';

function ReduxProviderInner({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();

  useEffect(() => {
    // Set up token refresh callback
    setTokenRefreshCallback((token: string) => {
      // Update the token in the auth state
      dispatch(setToken(token));
    });

    // Cleanup on unmount
    return () => {
      setTokenRefreshCallback(() => {});
    };
  }, [dispatch]);

  return <>{children}</>;
}

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ReduxProviderInner>{children}</ReduxProviderInner>
    </Provider>
  );
}
