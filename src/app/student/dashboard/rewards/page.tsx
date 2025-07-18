// src/app/student/dashboard/rewards/page.tsx
import { Award } from 'lucide-react';

export default function RewardsPage() {
  return (
    <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-10rem)]">
        <Award className="w-16 h-16 text-primary mb-4" />
        <h1 className="text-4xl font-bold font-headline">Rewards Coming Soon!</h1>
        <p className="mt-2 text-lg text-muted-foreground">
            We're working on an exciting new rewards program. Check back later!
        </p>
    </div>
  );
}
