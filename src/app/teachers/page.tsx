
'use client';
import { useState, useEffect } from 'react';
import { Instructor } from '@/lib/types';
import TeacherCard from '@/components/teacher-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllInstructors } from '@/lib/instructorService';
import { Card, CardContent } from '@/components/ui/card';

export default function BrowseTeachersPage() {
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [subject, setSubject] = useState('all');
    const [rating, setRating] = useState('all');

    const [allSubjects, setAllSubjects] = useState<string[]>([]);

    useEffect(() => {
        async function fetchInstructors() {
            setIsLoading(true);
            const fetchedInstructors = await getAllInstructors();
            setInstructors(fetchedInstructors);
            setAllSubjects([...new Set(fetchedInstructors.flatMap(i => i.subjects))]);
            setIsLoading(false);
        }
        fetchInstructors();
    }, []);

    const filteredInstructors = instructors.filter(instructor => {
        return (
            (instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             instructor.bio.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (subject === 'all' || instructor.subjects.includes(subject)) &&
            (rating === 'all' || instructor.rating >= parseFloat(rating))
        );
    });
    
    const TeacherSkeleton = () => (
      <div className="flex flex-col items-center space-y-3 text-center">
        <Skeleton className="h-24 w-24 rounded-full" />
        <div className="space-y-2 w-full">
          <Skeleton className="h-6 w-3/4 mx-auto" />
          <Skeleton className="h-4 w-1/2 mx-auto" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );

    return (
        <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-headline">Meet Our Instructors</h1>
                <p className="mt-4 text-lg text-muted-foreground">Find an expert to guide you on your learning journey.</p>
            </div>

            <Card className="mb-8">
              <CardContent className="p-4 md:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Input
                        placeholder="Search for instructors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="sm:col-span-2 lg:col-span-1"
                    />
                    <Select value={subject} onValueChange={setSubject} disabled={isLoading}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by subject" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Subjects</SelectItem>
                            {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={rating} onValueChange={setRating} disabled={isLoading}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by rating" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Rating</SelectItem>
                            <SelectItem value="4.5">4.5 Stars & Up</SelectItem>
                            <SelectItem value="4.0">4.0 Stars & Up</SelectItem>
                            <SelectItem value="3.5">3.5 Stars & Up</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </CardContent>
            </Card>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <TeacherSkeleton key={i} />)}
                </div>
            ) : filteredInstructors.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredInstructors.map((instructor) => (
                        <TeacherCard key={instructor.id} instructor={instructor} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-card rounded-lg">
                    <h2 className="text-2xl font-semibold">No Instructors Found</h2>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters or add instructors to your Firestore database.</p>
                </div>
            )}
        </div>
    );
}
