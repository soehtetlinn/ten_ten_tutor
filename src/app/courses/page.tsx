
'use client';
import { useState, useEffect, useMemo } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent } from '@/components/ui/card';
import { Search, X } from 'lucide-react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

export default function BrowseCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // State for filter inputs
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [format, setFormat] = useState(searchParams.get('format') || 'all');
  const [sortBy, setSortBy] = useState('newest');

  // State for applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: '',
    category: searchParams.get('category') || 'all',
    format: searchParams.get('format') || 'all',
    sortBy: 'newest',
    tag: searchParams.get('tag') || '',
  });

  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [allFormats, setAllFormats] = useState<string[]>([]);

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          setCourses(fetchedCourses);
          setAllCategories([...new Set(fetchedCourses.map(c => c.category))]);
          setAllFormats([...new Set(fetchedCourses.map(c => c.format))]);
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
  
  // Effect to update filters when URL search param changes
  useEffect(() => {
      const tag = searchParams.get('tag') || '';
      const category = searchParams.get('category') || 'all';
      const format = searchParams.get('format') || 'all';
      setAppliedFilters(prev => ({...prev, tag, category, format}));
  }, [searchParams]);

  const handleApplyFilters = () => {
    // When applying manual filters, clear any tag filter from the URL
    router.push(pathname);
    setAppliedFilters({ searchTerm, category, format, sortBy, tag: '' });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategory('all');
    setFormat('all');
    setSortBy('newest');
    // Also clear the URL tag param if it exists
    if(searchParams.get('tag')) router.push(pathname);
    setAppliedFilters({
        searchTerm: '',
        category: 'all',
        format: 'all',
        sortBy: 'newest',
        tag: '',
    });
  }

  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) ||
         course.description.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase())) &&
        (appliedFilters.category === 'all' || course.category === appliedFilters.category) &&
        (appliedFilters.format === 'all' || course.format === appliedFilters.format) &&
        (appliedFilters.tag === '' || course.tags.includes(appliedFilters.tag))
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
        {appliedFilters.tag && (
            <div className="mt-4 inline-flex items-center gap-2">
                <span className="text-muted-foreground">Showing courses tagged:</span>
                <Badge>{appliedFilters.tag}</Badge>
            </div>
        )}
      </div>

      <Card className="mb-8">
        <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Input
                placeholder="Search by keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="lg:col-span-2"
                />
                <Select value={category} onValueChange={setCategory} disabled={isLoading || allCategories.length === 0}>
                <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {allCategories.map((s, index) => <SelectItem key={`${s}-${index}`} value={s}>{s}</SelectItem>)}
                </SelectContent>
                </Select>
                <Select value={format} onValueChange={setFormat} disabled={isLoading || allFormats.length === 0}>
                <SelectTrigger>
                    <SelectValue placeholder="All Formats" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Formats</SelectItem>
                    {allFormats.map((f, index) => <SelectItem key={`${f}-${index}`} value={f}>{f}</SelectItem>)}
                </SelectContent>
                </Select>
                 <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="lg:col-start-3">
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Sort by: Newest</SelectItem>
                        <SelectItem value="price-asc">Sort by: Price (Low to High)</SelectItem>
                        <SelectItem value="price-desc">Sort by: Price (High to Low)</SelectItem>
                    </SelectContent>
                </Select>
                <div className="flex flex-col sm:flex-row gap-2 lg:col-start-4">
                    <Button onClick={handleApplyFilters} className="w-full">
                        <Search className="mr-2 h-4 w-4" /> Apply
                    </Button>
                    <Button onClick={handleClearFilters} variant="ghost" className="w-full">
                        <X className="mr-2 h-4 w-4" /> Clear
                    </Button>
                </div>
            </div>
        </CardContent>
      </Card>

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
    </div>
  );
}
