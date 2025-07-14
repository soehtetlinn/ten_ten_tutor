// src/app/instructor/dashboard/availability/page.tsx
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const timeSlots = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
];

type Availability = {
  [day: string]: string[];
};

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<Availability>({
    Monday: ['09:00', '11:00'],
    Wednesday: ['10:00', '14:00', '15:00'],
    Friday: ['09:00'],
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTimeSlotChange = (day: string, time: string) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = daySlots.includes(time)
        ? daySlots.filter(t => t !== time)
        : [...daySlots, time].sort();
      return { ...prev, [day]: newDaySlots };
    });
  };

  const handleSaveChanges = async () => {
    setIsLoading(true);
    // In a real app, you would save this to your database.
    console.log("Saving availability:", availability);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    toast({
      title: 'Availability Updated!',
      description: 'Your schedule has been saved successfully.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Availability</h1>
        <p className="text-muted-foreground mt-1">Set your weekly teaching schedule. Students will be able to book these times.</p>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Google Calendar Sync</CardTitle>
              <CardDescription>Automatically sync your availability with your Google Calendar to avoid booking conflicts. (Coming Soon!)</CardDescription>
          </CardHeader>
          <CardContent>
              <Button disabled>
                  Connect Google Calendar
              </Button>
          </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Weekly Schedule</CardTitle>
            <CardDescription>Select the hours you are typically available for teaching each week. All times are in your local timezone.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {daysOfWeek.map(day => (
            <div key={day} className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-4">{day}</h3>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-3">
                {timeSlots.map(time => {
                  const isChecked = availability[day]?.includes(time);
                  return (
                    <div key={time} className="flex items-center">
                       <Checkbox
                        id={`${day}-${time}`}
                        checked={isChecked}
                        onCheckedChange={() => handleTimeSlotChange(day, time)}
                      />
                      <Label htmlFor={`${day}-${time}`} className="ml-2 text-sm">
                        {time}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="pt-4 flex justify-end">
             <Button onClick={handleSaveChanges} disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}