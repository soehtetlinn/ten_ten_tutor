// src/app/courses/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { courseTagsByCategory } from '@/lib/course-categories';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { X } from 'lucide-react';
import { Label } from '@/components/ui/label';

function CoursesPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  
  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          const privateCourses = fetchedCourses.filter(c => c.format === 'Private Class');
          setCourses(privateCourses);
          setAvailableTags([...new Set(privateCourses.flatMap(c => c.tags || []))].sort());
        } else {
          setCourses([]);
        }
      } catch (error) {
          console.error("Failed to fetch courses:", error);
          setCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCourses();
  }, []);
  
  useEffect(() => {
      const tagsFromUrl = searchParams.get('tags');
      if (tagsFromUrl) {
          setSelectedTags(tagsFromUrl.split(','));
      }
  }, [searchParams]);

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const searchMatch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.subtitle.toLowerCase().includes(searchTerm.toLowerCase());
      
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
      <Skeleton className="h-[120px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <aside className="md:col-span-1">
        <Card>
          <CardContent className="p-4 space-y-6">
              <div>
                  <Label htmlFor="search" className="font-semibold">Search</Label>
                  <Input
                      id="search"
                      placeholder="Search by keyword..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mt-2"
                  />
              </div>
              <div>
                  <Label className="font-semibold">Filter by Tags</Label>
                  <div className="mt-2 space-y-4 max-h-96 overflow-y-auto pr-2">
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
              </div>
               {selectedTags.length > 0 && (
                <div className="pt-2">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTags([])} className="w-full text-xs">Clear all filters</Button>
                </div>
              )}
          </CardContent>
        </Card>
      </aside>
      <main className="md:col-span-3">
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
                <h2 className="text-2xl font-semibold">No Courses Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if courses have been added to the database.</p>
            </div>
        )}
      </main>
    </div>
  );
}


export default function BrowseCoursesPage() {
    const CourseSkeleton = () => (
        <div className="flex flex-col space-y-3">
          <Skeleton className="h-[120px] w-full rounded-xl" />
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
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Explore Private Classes</h1>
        <p className="mt-4 text-lg text-muted-foreground">Find the perfect fixed-structure course to achieve your goals.</p>
      </div>
      <Suspense fallback={
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      }>
        <CoursesPageContent />
      </Suspense>
    </div>
  );
}
