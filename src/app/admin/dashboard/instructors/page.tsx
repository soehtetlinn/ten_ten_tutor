// src/app/admin/dashboard/instructors/page.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, Edit, Star, Trash2, Loader2 } from 'lucide-react';
import { getAllInstructors, deleteInstructor } from '@/lib/instructorService';
import type { Instructor } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';

export default function ManageInstructorsPage() {
    const [instructors, setInstructors] = useState<Instructor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [instructorToDelete, setInstructorToDelete] = useState<Instructor | null>(null);
    const { toast } = useToast();

    const fetchInstructors = useCallback(async () => {
        setIsLoading(true);
        const fetchedInstructors = await getAllInstructors();
        setInstructors(fetchedInstructors);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchInstructors();
        
        // Re-fetch data when the window gains focus to ensure data is fresh
        const handleFocus = () => fetchInstructors();
        window.addEventListener('focus', handleFocus);
        return () => {
            window.removeEventListener('focus', handleFocus);
        };

    }, [fetchInstructors]);

    const handleDeleteClick = (instructor: Instructor) => {
        setInstructorToDelete(instructor);
    };

    const handleConfirmDelete = async () => {
        if (!instructorToDelete) return;
        
        setIsDeleting(true);
        try {
            await deleteInstructor(instructorToDelete.id);
            setInstructors(prevInstructors => prevInstructors.filter(i => i.id !== instructorToDelete.id));
            toast({
                title: "Instructor Deleted",
                description: `The profile for ${instructorToDelete.name} has been successfully deleted.`,
            });
        } catch (error) {
            console.error("Failed to delete instructor:", error);
            toast({
                title: "Deletion Failed",
                description: "Could not delete the instructor. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsDeleting(false);
            setInstructorToDelete(null);
        }
    };

    const InstructorSkeleton = () => (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                </div>
            </TableCell>
            <TableCell><Skeleton className="h-4 w-48" /></TableCell>
            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
            <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
        </TableRow>
    );
    
    const MobileInstructorSkeleton = () => (
        <Card>
            <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2 flex-grow">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
                 <Skeleton className="h-9 w-20" />
            </CardContent>
        </Card>
    );

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-headline">Manage Instructors</h1>
                        <p className="text-muted-foreground mt-1">View, edit, or add new instructors to the platform.</p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/dashboard/instructors/new">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Instructor
                        </Link>
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>All Instructors</CardTitle>
                        <CardDescription>A list of all instructors on the platform.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Desktop Table View */}
                        <Table className="hidden md:table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Subjects</TableHead>
                                    <TableHead>Rating</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => <InstructorSkeleton key={i} />)
                                ) : instructors.length > 0 ? (
                                    instructors.map(instructor => (
                                        <TableRow key={instructor.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-4">
                                                    <Avatar>
                                                        <AvatarImage src={instructor.avatarUrl} data-ai-hint="person" />
                                                        <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{instructor.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {instructor.subjects.slice(0, 3).map(subject => (
                                                        <Badge key={subject} variant="secondary">{subject}</Badge>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                                    {instructor.rating.toFixed(1)} 
                                                    <span className="text-muted-foreground">({instructor.reviews})</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/admin/dashboard/instructors/${instructor.id}/edit`}>
                                                        <Edit className="mr-2 h-3 w-3" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteClick(instructor)}>
                                                    <Trash2 className="mr-2 h-3 w-3" />
                                                    Delete
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">No instructors found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        {/* Mobile Card View */}
                        <div className="md:hidden space-y-4">
                            {isLoading ? (
                                [...Array(5)].map((_, i) => <MobileInstructorSkeleton key={i} />)
                            ) : instructors.length > 0 ? (
                                instructors.map(instructor => (
                                    <Card key={instructor.id}>
                                        <CardContent className="p-4 flex items-center gap-4">
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={instructor.avatarUrl} data-ai-hint="person" />
                                                <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-grow">
                                                <p className="font-semibold">{instructor.name}</p>
                                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                                    {instructor.rating.toFixed(1)} ({instructor.reviews})
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/admin/dashboard/instructors/${instructor.id}/edit`}>
                                                        <Edit className="mr-2 h-3 w-3" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteClick(instructor)}>
                                                    <Trash2 className="mr-2 h-3 w-3" />
                                                    Delete
                                                </Button>
                                            </div>
                                        </CardContent>
                                        {instructor.subjects.length > 0 && (
                                            <CardFooter className="px-4 pb-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {instructor.subjects.map(subject => (
                                                        <Badge key={subject} variant="secondary">{subject}</Badge>
                                                    ))}
                                                </div>
                                            </CardFooter>
                                        )}
                                    </Card>
                                ))
                            ) : (
                                <p className="text-center h-24 text-muted-foreground">No instructors found.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
            <AlertDialog open={!!instructorToDelete} onOpenChange={(open) => !open && setInstructorToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the instructor 
                            <span className="font-bold"> {instructorToDelete?.name}</span> and all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setInstructorToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete} disabled={isDeleting}>
                             {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                             Continue
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
