
import React, { Suspense } from 'react';
import LoginClientContent from './login-client-content';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
         <span className="sr-only">Loading login page...</span>
      </div>
    }>
      <LoginClientContent />
    </Suspense>
  );
}
