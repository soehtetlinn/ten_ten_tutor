import type { Course } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';
import { Users, Star } from 'lucide-react';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const instructorName = course.instructor?.name || 'Instructor';
  const instructorRating = course.instructor?.rating || 0;
  const instructorReviews = course.instructor?.reviews || 0;

  const canSplit = course.costSplit?.enabled;
  const maxStudents = course.costSplit?.maxStudents;
  
  const categoryHint = course.tags?.[0] ? course.tags[0].toLowerCase() : 'course';


  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="p-0">
          <Link href={`/course-details/${course.id}`}>
            <Image
                src={`https://picsum.photos/seed/${course.id}/400/200`}
                alt={course.title}
                width={400}
                height={200}
                className="w-full h-40 object-cover"
                data-ai-hint={categoryHint}
            />
          </Link>
      </CardHeader>
       <CardContent className="pt-4 flex-grow">
            <div className="flex flex-wrap gap-1 mb-2">
                {course.tags?.slice(0, 2).map(tag => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
            </div>
            <CardTitle className="font-headline text-lg leading-tight mt-2">
                <Link href={`/course-details/${course.id}`}>{course.title}</Link>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{course.subtitle}</p>

            <div className="flex items-center text-sm text-muted-foreground mt-4">
              <span>by </span>
              <Link href={`/teachers/${course.instructorId}`} className="font-semibold text-foreground hover:underline ml-1">
                {instructorName}
              </Link>
            </div>
             {course.format === 'Private Class' && canSplit && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2 p-2 bg-secondary/50 rounded-md w-fit">
                    <Users className="h-3 w-3" />
                    <span>Splittable up to {maxStudents} students</span>
                </div>
            )}
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 pt-0">
        <div className="font-bold text-lg text-primary">
          ${course.priceUSD.toLocaleString()}
        </div>
        <Button asChild variant="outline" size="sm">
            <Link href={`/course-details/${course.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
