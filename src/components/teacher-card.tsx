import type { Instructor } from '@/lib/types';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from './ui/button';
import { Star } from 'lucide-react';

interface TeacherCardProps {
  instructor: Instructor;
}

export default function TeacherCard({ instructor }: TeacherCardProps) {
  return (
    <Card className="flex flex-col h-full text-center transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <CardHeader>
        <Link href={`/teachers/${instructor.id}`} className="block">
          <Avatar className="h-24 w-24 mx-auto shadow-md">
            <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
            <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
        </Link>
      </CardHeader>
      <CardContent className="flex-grow">
        <h3 className="font-bold text-xl font-headline">
          <Link href={`/teachers/${instructor.id}`}>{instructor.name}</Link>
        </h3>
        <div className="flex items-center justify-center gap-1 text-amber-400 my-2">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-bold text-foreground">{instructor.rating}</span>
            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3 mt-2">{instructor.bio}</p>
        <div className="flex flex-wrap gap-2 justify-center mt-4">
            {instructor.subjects.slice(0,3).map((subject) => (
                <Badge key={subject} variant="secondary">{subject}</Badge>
            ))}
        </div>
      </CardContent>
      <CardFooter className="justify-center">
        <Button asChild>
            <Link href={`/teachers/${instructor.id}`}>View Profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
