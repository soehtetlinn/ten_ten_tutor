// src/app/courses/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Search, X, Users } from 'lucide-react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


const testPrepDepartments = ['SAT', 'GED', 'IGCSE', 'IELTS'];

type RecruitingGroup = {
  id: string,
  courseId: string;
  courseTitle: string;
  hostStudentName: string;
  spotsFilled: number;
  spotsTotal: number;
  department: string;
};


// A new card component for recruiting groups
const RecruitingGroupCard = ({ group }: { group: RecruitingGroup }) => (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
        <CardContent className="p-6 flex-grow">
            <p className="text-sm text-primary font-semibold">Recruiting Now</p>
            <h3 className="font-bold font-headline text-xl mt-1">{group.courseTitle}</h3>
            <p className="text-sm text-muted-foreground mt-2">Group started by {group.hostStudentName}</p>
        </CardContent>
        <CardFooter className="flex-col items-start gap-3 p-6 pt-0">
             <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold">{group.spotsFilled} / {group.spotsTotal}</span>
                <span className="text-muted-foreground">spots filled</span>
            </div>
            <Button asChild className="w-full">
                <Link href={`/course-details/${group.courseId}?group=${group.id}`}>View & Join Group</Link>
            </Button>
        </CardFooter>
    </Card>
);

function CoursesPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [recruitingGroups, setRecruitingGroups] = useState<RecruitingGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // State for filter inputs
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState(searchParams.get('department') || 'all');
  const [sortBy, setSortBy] = useState('newest');

  // State for applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: '',
    department: searchParams.get('department') || 'all',
    sortBy: 'newest',
  });


  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          // Only show Private courses on this page
          setCourses(fetchedCourses.filter(c => c.format === 'Private Class'));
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
    
    // Fetch recruiting groups from localStorage
    const storedGroups = JSON.parse(localStorage.getItem('recruitingGroups') || '[]');
    setRecruitingGroups(storedGroups);

  }, []);
  
  // Effect to update filters when URL search param changes
  useEffect(() => {
      const department = searchParams.get('department') || 'all';
      setAppliedFilters(prev => ({...prev, department}));
  }, [searchParams]);

  const handleApplyFilters = () => {
    router.push(pathname);
    setAppliedFilters({ searchTerm, department, sortBy });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setDepartment('all');
    setSortBy('newest');
    if(searchParams.get('department')) router.push(pathname);
    setAppliedFilters({
        searchTerm: '',
        department: 'all',
        sortBy: 'newest',
    });
  }

  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) ||
         course.description.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase())) &&
        (appliedFilters.department === 'all' || course.department === appliedFilters.department)
      );
    });

    switch (appliedFilters.sortBy) {
        case 'price-asc':
            filtered.sort((a, b) => a.priceUSD - b.priceUSD);
            break;
        case 'price-desc':
            filtered.sort((a, b) => b.priceUSD - a.priceUSD);
            break;
        case 'newest':
        default:
            // Assuming newer courses have higher IDs for now.
            // In a real app, you'd sort by a createdAt timestamp.
            filtered.sort((a, b) => parseInt(b.id, 10) - parseInt(a.id, 10));
            break;
    }

    return filtered;
  }, [courses, appliedFilters]);
  
  const filteredRecruitingGroups = useMemo(() => {
    return recruitingGroups.filter(group => {
      return (
        group.courseTitle.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) &&
        (appliedFilters.department === 'all' || group.department === appliedFilters.department)
      );
    });
  }, [recruitingGroups, appliedFilters]);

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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Input
                    placeholder="Search by keyword..."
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
                        {testPrepDepartments.map((dep, index) => <SelectItem key={`${dep}-${index}`} value={dep}>{dep}</SelectItem>)}
                    </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger>
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Sort by: Newest</SelectItem>
                            <SelectItem value="price-asc">Sort by: Price (Low to High)</SelectItem>
                            <SelectItem value="price-desc">Sort by: Price (High to High)</SelectItem>
                        </SelectContent>
                    </Select>
                    <div className="flex flex-col sm:flex-row gap-2 md:col-span-2 lg:col-span-4">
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

      <Tabs defaultValue="join-group" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
          <TabsTrigger value="join-group">Join a Group</TabsTrigger>
          <TabsTrigger value="browse-all">Browse All Classes</TabsTrigger>
        </TabsList>
        <TabsContent value="join-group" className="mt-8">
            <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold font-headline">Join an Existing Group & Save</h2>
                <p className="mt-2 text-lg text-muted-foreground">These private classes are actively recruiting students. Join a group to share the cost!</p>
            </div>
             <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredRecruitingGroups.map((group) => (
                    <RecruitingGroupCard key={group.id} group={group} />
                ))}
            </div>
             {filteredRecruitingGroups.length === 0 && (
                 <div className="text-center py-20 bg-card rounded-lg">
                    <h2 className="text-2xl font-semibold">No Recruiting Groups Found</h2>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters or be the first to start a group from the "Browse All Classes" tab.</p>
                </div>
             )}
        </TabsContent>
        <TabsContent value="browse-all" className="mt-8">
          <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-bold font-headline">Or, Browse All Private Classes</h2>
              <p className="mt-2 text-lg text-muted-foreground">Enroll in a class directly or start your own group to split the cost.</p>
          </div>

          {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
              </div>
          ) : filteredAndSortedCourses.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredAndSortedCourses.map((course) => (
                      <CourseCard key={course.id} course={course} />
                  ))}
              </div>
          ) : (
              <div className="text-center py-20 bg-card rounded-lg">
                  <h2 className="text-2xl font-semibold">No Courses Found</h2>
                  <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if courses have been added to the database.</p>
              </div>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}


export default function BrowseCoursesPage() {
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
