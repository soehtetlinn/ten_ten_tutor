'use client';
import { useState } from 'react';
import { instructors } from '@/lib/mock-data';
import TeacherCard from '@/components/teacher-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const allSubjects = [...new Set(instructors.flatMap(i => i.subjects))];

export default function BrowseTeachersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [subject, setSubject] = useState('all');
    const [rating, setRating] = useState('all');

    const filteredInstructors = instructors.filter(instructor => {
        return (
            (instructor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             instructor.bio.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (subject === 'all' || instructor.subjects.includes(subject)) &&
            (rating === 'all' || instructor.rating >= parseFloat(rating))
        );
    });

    return (
        <div className="container max-w-screen-xl py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-headline">Meet Our Instructors</h1>
                <p className="mt-4 text-lg text-muted-foreground">Find an expert to guide you on your learning journey.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-4 rounded-lg bg-card border">
                <Input
                    placeholder="Search for instructors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="md:col-span-1"
                />
                <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by subject" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Subjects</SelectItem>
                        {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select value={rating} onValueChange={setRating}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by rating" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Any Rating</SelectItem>
                        <SelectItem value="4.5">4.5 Stars & Up</SelectItem>
                        <SelectItem value="4.0">4.0 Stars & Up</SelectItem>
                        <SelectItem value="3.5">3.5 Stars & Up</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {filteredInstructors.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredInstructors.map((instructor) => (
                        <TeacherCard key={instructor.id} instructor={instructor} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-card rounded-lg">
                    <h2 className="text-2xl font-semibold">No Instructors Found</h2>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters to find what you're looking for.</p>
                </div>
            )}
        </div>
    );
}
