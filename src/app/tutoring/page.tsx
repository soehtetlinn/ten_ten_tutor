// src/app/tutoring/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { BookUser, Check, ChevronsUpDown, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { courseTags } from '@/lib/course-categories';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

function TutoringPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        setCourses(fetchedCourses.filter(c => c.format === 'Tutoring Bundle'));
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
                        selectedTags.every(tag => course.tags?.includes(tag));

      return searchMatch && tagsMatch;
    });
  }, [courses, searchTerm, selectedTags]);
  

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
    <>
      <Card className="mb-8">
            <CardContent className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        placeholder="Search bundles by keyword or instructor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                            >
                                <span className="truncate">
                                    {selectedTags.length > 0 ? `${selectedTags.length} tags selected` : "Filter by tags..."}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                                <CommandInput placeholder="Search tags..." />
                                <CommandEmpty>No tags found.</CommandEmpty>
                                <CommandGroup>
                                    {courseTags.map((tag) => (
                                        <CommandItem
                                            key={tag}
                                            value={tag}
                                            onSelect={(currentValue) => {
                                                const isSelected = selectedTags.includes(currentValue);
                                                if (isSelected) {
                                                    setSelectedTags(selectedTags.filter((t) => t !== currentValue));
                                                } else {
                                                    setSelectedTags([...selectedTags, currentValue]);
                                                }
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    selectedTags.includes(tag) ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            {tag}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>
                {selectedTags.length > 0 && (
                <div className="pt-4 flex flex-wrap gap-2 items-center">
                    {selectedTags.map(tag => (
                        <Badge key={tag} variant="secondary" className="pr-1">
                            {tag}
                            <button
                                onClick={() => setSelectedTags(selectedTags.filter(t => t !== tag))}
                                className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            >
                                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                            </button>
                        </Badge>
                    ))}
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTags([])} className="h-auto py-0.5 px-2 text-xs">Clear all</Button>
                </div>
            )}
            </CardContent>
        </Card>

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
                <h2 className="text-2xl font-semibold">No Tutoring Bundles Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check back later for new tutoring options.</p>
            </div>
        )}
    </>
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
    <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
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
