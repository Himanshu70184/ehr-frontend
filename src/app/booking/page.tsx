import { Suspense } from 'react';
import BookingPageClient from './bookingDetails';

export default function BookingPage() {
  return (
    <Suspense fallback={<div></div>}>
      <BookingPageClient/>
    </Suspense>
  );
}