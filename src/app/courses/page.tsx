
'use client';
import { useState, useEffect } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';

export default function BrowseCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subject, setSubject] = useState('all');
  const [format, setFormat] = useState('all');
  
  const [allSubjects, setAllSubjects] = useState<string[]>([]);
  const [allFormats, setAllFormats] = useState<string[]>([]);
  
  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          setCourses(fetchedCourses);
          setAllSubjects([...new Set(fetchedCourses.map(c => c.subject))]);
          setAllFormats([...new Set(fetchedCourses.map(c => c.format))]);
        } else {
          setCourses([]); // Ensure courses is an empty array if fetch returns null/undefined
        }
      } catch (error) {
          console.error("Failed to fetch courses:", error);
          setCourses([]); // Set to empty array on error
      } finally {
        setIsLoading(false);
      }
    }
    fetchCourses();
  }, []);
  
  const filteredCourses = courses.filter(course => {
    return (
      (course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
       course.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (subject === 'all' || course.subject === subject) &&
      (format === 'all' || course.format === format)
    );
  });
  
  const CourseSkeleton = () => (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[200px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );

  return (
    <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Explore Our Courses</h1>
        <p className="mt-4 text-lg text-muted-foreground">Find the perfect learning path to achieve your goals.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-4 rounded-lg bg-card border">
        <Input
          placeholder="Search for courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="md:col-span-1"
        />
        <Select value={subject} onValueChange={setSubject} disabled={isLoading || allSubjects.length === 0}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by subject" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={format} onValueChange={setFormat} disabled={isLoading || allFormats.length === 0}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            {allFormats.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      
      {isLoading ? (
         <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
            <h2 className="text-2xl font-semibold">No Courses Found</h2>
            <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if courses have been added to the database.</p>
        </div>
      )}
    </div>
  );
}
