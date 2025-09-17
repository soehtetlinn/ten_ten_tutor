
import type { Course } from '@/lib/types';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';
import { Users, Star } from 'lucide-react';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const instructorName = course.instructor?.name || 'Instructor';
  const tagBaseUrl = course.format === 'Tutoring Bundle' ? '/tutoring' : '/courses';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="p-4">
        <div className="flex flex-wrap gap-1 mb-2">
            {course.tags?.slice(0, 2).map(tag => (
                <Link key={tag} href={`${tagBaseUrl}?tags=${encodeURIComponent(tag)}`}>
                    <Badge variant="secondary" className="transition-colors hover:bg-primary/20">{tag}</Badge>
                </Link>
            ))}
        </div>
        <CardTitle className="font-headline text-lg leading-tight">
            <Link href={`/course-details/${course.id}`}>{course.title}</Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow px-4 pt-0">
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2 h-[40px]">{course.subtitle}</p>
            <div className="flex items-center text-sm text-muted-foreground mt-4">
              <span>by </span>
              <Link href={`/teachers/${course.instructorId}`} className="font-semibold text-foreground hover:underline ml-1">
                {instructorName}
              </Link>
            </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 pt-0">
        <div className="font-bold text-lg text-primary">
          {course.format === 'Tutoring Bundle' ? 'from ' : ''}{course.priceMMK.toLocaleString()} MMK
        </div>
        <Button asChild variant="outline" size="sm">
            <Link href={`/course-details/${course.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
