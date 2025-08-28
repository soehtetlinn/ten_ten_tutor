
import type { Course } from '@/lib/types';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';
import { Users } from 'lucide-react';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const instructorName = course.instructor?.name || 'Instructor';

  const canSplit = course.costSplit?.enabled;
  const maxStudents = course.costSplit?.maxStudents;

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="p-6">
          <div className="flex flex-wrap gap-1 mb-2">
              {course.tags?.slice(0, 3).map(tag => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
          </div>
          <CardTitle className="font-headline text-xl leading-tight">
              <Link href={`/course-details/${course.id}`}>{course.title}</Link>
          </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-2">{course.subtitle}</p>
        <div className="flex items-center pt-4">
          <span className="ml-2 text-sm font-medium">{instructorName}</span>
        </div>
        
        {course.format === 'Private Class' && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4 p-2 bg-secondary/50 rounded-md">
            <Users className="h-4 w-4" />
            {canSplit ? (
              <span>Splittable up to {maxStudents} students</span>
            ) : (
              <span>1-on-1 Exclusive</span>
            )}
          </div>
        )}

      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="font-bold text-lg text-primary">
          ${course.priceUSD.toLocaleString()}
        </div>
        <Button asChild variant="outline">
            <Link href={`/course-details/${course.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
