// src/app/instructor/dashboard/page.tsx
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function InstructorDashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/instructor/dashboard/courses');
  }, [router]);

  return (
    <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
