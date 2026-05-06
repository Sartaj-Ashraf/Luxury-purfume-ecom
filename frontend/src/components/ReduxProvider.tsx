'use client';

import { Provider } from 'react-redux';
import { store } from '@/store';
import { setTokenRefreshCallback, api } from '@/lib/api';
import { useDispatch } from 'react-redux';
import { setUser } from '@/store/authSlice';
import { useEffect } from 'react';

function ReduxProviderInner({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();

  useEffect(() => {
    // Set up token refresh callback
    setTokenRefreshCallback((tokens) => {
      dispatch(setUser(tokens));
    });

    // Cleanup on unmount
    return () => {
      setTokenRefreshCallback(null);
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
