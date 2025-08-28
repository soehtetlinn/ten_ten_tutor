// src/components/enrolled-course-card.tsx
import type { Course } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface EnrolledCourseCardProps {
  course: Course;
  progress: number;
}

export default function EnrolledCourseCard({ course, progress }: EnrolledCourseCardProps) {
  const instructorName = course.instructor?.name || 'Instructor';
  const categoryHint = course.category ? course.category.toLowerCase() : 'course';
  const tagHint = course.tags && course.tags.length > 0 ? course.tags[0].toLowerCase() : '';

  return (
    <Card className="flex flex-col h-full overflow-hidden">
      <CardHeader className="p-0">
        <Link href={`/student/dashboard/courses/${course.id}`} className="block">
          <Image
            src={course.imageUrl}
            alt={course.title}
            width={600}
            height={400}
            className="w-full h-40 object-cover"
            data-ai-hint={`${categoryHint} ${tagHint}`.trim()}
          />
        </Link>
        <div className="p-4 sm:p-6 pb-2">
            <CardTitle className="font-headline text-base sm:text-lg leading-tight">
                <Link href={`/student/dashboard/courses/${course.id}`}>{course.title}</Link>
            </CardTitle>
             <p className="text-sm text-muted-foreground mt-1">by {instructorName}</p>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-2 px-4 sm:px-6">
         <div>
            <div className="flex justify-between items-center mb-1">
                <p className="text-sm text-muted-foreground">Progress</p>
                <p className="text-sm font-semibold">{progress}%</p>
            </div>
            <Progress value={progress} className="h-2" />
        </div>
      </CardContent>
      <CardFooter className="p-4 sm:p-6">
        <Button asChild className="w-full">
            <Link href={`/student/dashboard/courses/${course.id}`}>
                {progress === 100 ? 'Review Course' : 'Continue Learning'}
            </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
