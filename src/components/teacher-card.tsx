
import type { Instructor } from '@/lib/types';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';

interface TeacherCardProps {
  instructor: Instructor;
}

export default function TeacherCard({ instructor }: TeacherCardProps) {
  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
        <CardHeader className="p-6">
             <CardTitle className="font-headline text-lg leading-tight">
                <Link href={`/teachers/${instructor.id}`}>{instructor.name}</Link>
            </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow px-6 pt-0">
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2 h-[40px]">{instructor.bio}</p>
             <div className="flex flex-wrap gap-1 mt-4">
              {instructor.subjects.slice(0, 3).map((subject) => (
                  <Badge key={subject} variant="secondary" className="text-xs">{subject}</Badge>
              ))}
          </div>
        </CardContent>
        <CardFooter className="p-6 pt-0">
          <Button asChild variant="outline" size="sm" className="w-full">
              <Link href={`/teachers/${instructor.id}`}>View Profile</Link>
          </Button>
        </CardFooter>
    </Card>
  );
}
