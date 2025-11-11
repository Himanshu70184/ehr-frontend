// app/set-password/page.tsx
import { Suspense } from 'react';
import SetPasswordForm from './set-password-form';

export default function SetPasswordPage() {
  return (
    <div className="">
      <Suspense fallback={<div></div>}>
        <SetPasswordForm />
      </Suspense>
    </div>
  );
}
