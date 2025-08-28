// src/app/tutoring/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course, CourseCategory } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { BookUser, Search, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { getAllCategories } from '@/lib/taxonomyService';

function TutoringPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // State for filter inputs
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState(searchParams.get('department') || 'all');

  // State for applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: '',
    department: searchParams.get('department') || 'all',
  });

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [fetchedCourses, fetchedCategories] = await Promise.all([
            getAllCourses(),
            getAllCategories()
        ]);
        
        setCourses(fetchedCourses.filter(c => c.format === 'Tutoring Bundle'));
        setCategories(fetchedCategories);
        
      } catch (error) {
          console.error("Failed to fetch data:", error);
          setCourses([]);
          setCategories([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const allDepartments = useMemo(() => {
      const departmentsSet = new Set<string>();
      categories.forEach(category => {
          category.departments.forEach(dept => {
              departmentsSet.add(dept.name);
          });
      });
      return Array.from(departmentsSet).sort();
  }, [categories]);
  
  // Effect to update filters when URL search param changes
  useEffect(() => {
      const departmentParam = searchParams.get('department') || 'all';
      setAppliedFilters(prev => ({...prev, department: departmentParam}));
  }, [searchParams]);

  const handleApplyFilters = () => {
    setAppliedFilters({ searchTerm, department });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setDepartment('all');
    setAppliedFilters({
        searchTerm: '',
        department: 'all',
    });
  }

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) ||
         course.description.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) ||
         course.instructor.name.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase())) &&
        (appliedFilters.department === 'all' || course.department === appliedFilters.department)
      );
    });
  }, [courses, appliedFilters]);
  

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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Input
                        placeholder="Search bundles..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="lg:col-span-2"
                    />
                    <Select value={department} onValueChange={setDepartment} disabled={isLoading}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Departments" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Departments</SelectItem>
                            {allDepartments.map((dep) => <SelectItem key={dep} value={dep}>{dep}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <div className="flex flex-col sm:flex-row gap-2 md:col-span-2 lg:col-span-3">
                        <Button onClick={handleApplyFilters} className="w-full lg:w-auto">
                            <Search className="mr-2 h-4 w-4" /> Apply Filters
                        </Button>
                        <Button onClick={handleClearFilters} variant="ghost" className="w-full lg:w-auto">
                            <X className="mr-2 h-4 w-4" /> Clear Filters
                        </Button>
                    </div>
                </div>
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
