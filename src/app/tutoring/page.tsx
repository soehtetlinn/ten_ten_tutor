// src/app/tutoring/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { BookUser, ListFilter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSearchParams } from 'next/navigation';
import { courseTagsByCategory } from '@/lib/course-categories';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet";
import { ScrollArea } from '@/components/ui/scroll-area';

function TutoringPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        const tutoringCourses = fetchedCourses.filter(c => c.format === 'Tutoring Bundle');
        setCourses(tutoringCourses);
        setAvailableTags([...new Set(tutoringCourses.flatMap(c => c.tags || []))].sort());
      } catch (error) {
          console.error("Failed to fetch data:", error);
          setCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  
  // Effect to update filters when URL search param changes
  useEffect(() => {
      const tagsFromUrl = searchParams.get('tags');
      if (tagsFromUrl) {
          setSelectedTags(tagsFromUrl.split(','));
      }
  }, [searchParams]);

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const searchMatch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.instructor.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const tagsMatch = selectedTags.length === 0 ||
                        selectedTags.some(tag => course.tags?.includes(tag));

      return searchMatch && tagsMatch;
    });
  }, [courses, searchTerm, selectedTags]);

  const handleTagChange = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };
  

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

   const FilterSheet = () => (
     <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">
            <ListFilter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </SheetTrigger>
        <SheetContent>
            <SheetHeader>
              <SheetTitle>Filter Bundles</SheetTitle>
              <SheetDescription>
                Refine your search by keyword, instructor, or tags.
              </SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-6">
                <div>
                  <Label htmlFor="search" className="font-semibold">Search</Label>
                  <Input
                      id="search"
                      placeholder="Search bundles or instructors..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mt-2"
                  />
                </div>
                <div>
                    <Label className="font-semibold">Filter by Tags</Label>
                    <ScrollArea className="mt-2 h-96 pr-2">
                      <div className="space-y-4">
                        {courseTagsByCategory.map(category => {
                          const relevantTags = category.tags.filter(tag => availableTags.includes(tag));
                          if (relevantTags.length === 0) return null;

                          return (
                            <div key={category.category}>
                              <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                              <div className="space-y-2">
                                  {relevantTags.map(tag => (
                                      <div key={tag} className="flex items-center space-x-2">
                                          <Checkbox
                                              id={`tag-${tag}`}
                                              checked={selectedTags.includes(tag)}
                                              onCheckedChange={() => handleTagChange(tag)}
                                          />
                                          <Label htmlFor={`tag-${tag}`} className="font-normal cursor-pointer flex-1">{tag}</Label>
                                      </div>
                                  ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </ScrollArea>
                </div>
            </div>
             <SheetFooter>
                 {selectedTags.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setSelectedTags([])} className="w-full text-xs">Clear all filters</Button>
                )}
            </SheetFooter>
        </SheetContent>
      </Sheet>
  );

  return (
    <div className="space-y-6">
        <div className="flex justify-end">
            <FilterSheet />
        </div>
        <main>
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
              <div className="text-center py-20 bg-card rounded-lg col-span-full">
                  <h2 className="text-2xl font-semibold">No Tutoring Bundles Found</h2>
                  <p className="mt-2 text-muted-foreground">Try adjusting your filters or check back later for new tutoring options.</p>
              </div>
          )}
        </main>
    </div>
  );
}


export default function BrowseTutoringPage() {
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
    <div className="container py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <BookUser className="mx-auto h-12 w-12 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Tutoring Bundles</h1>
        <p className="mt-4 text-lg text-muted-foreground">Get flexible 1-on-1 help sessions for homework, exam prep, or specific topics.</p>
      </div>
      <Suspense fallback={
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      }>
        <TutoringPageContent />
      </Suspense>
    </div>
  );
}
