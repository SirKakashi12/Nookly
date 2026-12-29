import { useState } from 'react';

import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

export default function RootNavigator() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  if (!isSignedIn) {
    return <AuthStack onLogin={() => setIsSignedIn(true)} />;
  }

  return <MainTabs />;
}