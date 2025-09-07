// src/app/teachers/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Instructor } from '@/lib/types';
import TeacherCard from '@/components/teacher-card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllInstructors } from '@/lib/instructorService';
import { Card, CardContent } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { courseTagsByCategory } from '@/lib/course-categories';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ListFilter } from 'lucide-react';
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

function TeachersPageContent() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([]);

  useEffect(() => {
    async function fetchInstructors() {
      setIsLoading(true);
      try {
        const fetchedInstructors = await getAllInstructors();
        setInstructors(fetchedInstructors);
        setAvailableSubjects([...new Set(fetchedInstructors.flatMap(i => i.subjects || []))].sort());
      } catch (error) {
        console.error("Failed to fetch instructors:", error);
        setInstructors([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchInstructors();
  }, []);

  // Effect to update filters when URL search param changes
  useEffect(() => {
      const subjectsFromUrl = searchParams.get('subjects');
      if (subjectsFromUrl) {
          setSelectedSubjects(subjectsFromUrl.split(','));
      }
  }, [searchParams]);

  const filteredInstructors = useMemo(() => {
    return instructors.filter(instructor => {
      const searchMatch = instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          instructor.bio.toLowerCase().includes(searchTerm.toLowerCase());
      
      const subjectMatch = selectedSubjects.length === 0 ||
                        selectedSubjects.some(tag => instructor.subjects?.includes(tag));

      return searchMatch && subjectMatch;
    });
  }, [instructors, searchTerm, selectedSubjects]);

  const handleSubjectChange = (subject: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subject) 
        ? prev.filter(s => s !== subject) 
        : [...prev, subject]
    );
  };
  
  const TeacherSkeleton = () => (
    <div className="flex flex-col space-y-3">
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-12 w-full" />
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
              <SheetTitle>Filter Instructors</SheetTitle>
              <SheetDescription>
                Refine your search by name or subject.
              </SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-6">
                <div>
                  <Label htmlFor="search" className="font-semibold">Search</Label>
                  <Input
                      id="search"
                      placeholder="Search by name or keyword..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mt-2"
                  />
                </div>
                <div>
                    <Label className="font-semibold">Filter by Subject</Label>
                    <ScrollArea className="mt-2 h-96 pr-2">
                      <div className="space-y-4">
                        {courseTagsByCategory.map(category => {
                          const relevantSubjects = category.tags.filter(tag => availableSubjects.includes(tag));
                          if (relevantSubjects.length === 0) return null;
                          
                          return (
                            <div key={category.category}>
                              <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                              <div className="space-y-2">
                                  {relevantSubjects.map(subject => (
                                      <div key={subject} className="flex items-center space-x-2">
                                          <Checkbox
                                              id={`subject-${subject}`}
                                              checked={selectedSubjects.includes(subject)}
                                              onCheckedChange={() => handleSubjectChange(subject)}
                                          />
                                          <Label htmlFor={`subject-${subject}`} className="font-normal cursor-pointer flex-1">{subject}</Label>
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
                {selectedSubjects.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => setSelectedSubjects([])} className="w-full text-xs">Clear all filters</Button>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => <TeacherSkeleton key={i} />)}
            </div>
        ) : filteredInstructors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInstructors.map((instructor) => (
                    <TeacherCard key={instructor.id} instructor={instructor} />
                ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-card rounded-lg col-span-full">
                <h2 className="text-2xl font-semibold">No Instructors Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if instructors have been added to the database.</p>
            </div>
        )}
      </main>
    </div>
  );
}

export default function BrowseTeachersPage() {
    const TeacherSkeleton = () => (
      <div className="flex flex-col space-y-3">
        <div className="space-y-2 w-full">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );

    return (
        <div className="container py-12 px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-headline">Meet Our Instructors</h1>
                <p className="mt-4 text-lg text-muted-foreground">Find an expert to guide you on your learning journey.</p>
            </div>
            <Suspense fallback={
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => <TeacherSkeleton key={i} />)}
                </div>
            }>
                <TeachersPageContent />
            </Suspense>
        </div>
    );
}
