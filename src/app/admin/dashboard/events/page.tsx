// src/app/admin/dashboard/events/page.tsx
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, Edit, Trash2, Loader2, Calendar, MapPin } from 'lucide-react';
import { getAllEvents, deleteEvent } from '@/lib/eventService';
import type { Event } from '@/lib/types';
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
import { format } from 'date-fns';

export default function ManageEventsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        async function fetchEvents() {
            setIsLoading(true);
            const fetchedEvents = await getAllEvents();
            setEvents(fetchedEvents);
            setIsLoading(false);
        }
        fetchEvents();
    }, []);

    const handleDeleteClick = (event: Event) => {
        setEventToDelete(event);
    };

    const handleConfirmDelete = async () => {
        if (!eventToDelete) return;
        
        setIsDeleting(true);
        try {
            await deleteEvent(eventToDelete.id);
            setEvents(prevEvents => prevEvents.filter(e => e.id !== eventToDelete.id));
            toast({
                title: "Event Deleted",
                description: `"${eventToDelete.title}" has been successfully deleted.`,
            });
        } catch (error) {
            console.error("Failed to delete event:", error);
            toast({
                title: "Deletion Failed",
                description: "Could not delete the event. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsDeleting(false);
            setEventToDelete(null);
        }
    };

    const EventSkeleton = () => (
        <TableRow>
            <TableCell><Skeleton className="h-4 w-48" /></TableCell>
            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
            <TableCell className="text-right space-x-2">
                <Skeleton className="h-8 w-16 inline-block" />
                <Skeleton className="h-8 w-16 inline-block" />
            </TableCell>
        </TableRow>
    );

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold font-headline">Manage Events</h1>
                        <p className="text-muted-foreground mt-1">View, edit, or add new events to the platform.</p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/dashboard/events/new">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Event
                        </Link>
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>All Events</CardTitle>
                        <CardDescription>A list of all events on the platform.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => <EventSkeleton key={i} />)
                                ) : events.length > 0 ? (
                                    events.map(event => (
                                        <TableRow key={event.id}>
                                            <TableCell>
                                                <div className="font-medium">{event.title}</div>
                                                <div className="text-sm text-muted-foreground">{event.category}</div>
                                            </TableCell>
                                            <TableCell>
                                                {format(new Date(event.date), 'MMM d, yyyy')}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{event.type}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/admin/dashboard/events/${event.id}/edit`}>
                                                        <Edit className="mr-2 h-3 w-3" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteClick(event)}>
                                                    <Trash2 className="mr-2 h-3 w-3" />
                                                    Delete
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">No events found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <AlertDialog open={!!eventToDelete} onOpenChange={(open) => !open && setEventToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the event
                            <span className="font-bold"> "{eventToDelete?.title}"</span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setEventToDelete(null)}>Cancel</AlertDialogCancel>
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
