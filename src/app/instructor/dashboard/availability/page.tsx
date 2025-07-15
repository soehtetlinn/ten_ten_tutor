// src/app/instructor/dashboard/availability/page.tsx
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const timeOptions = Array.from({ length: 48 }, (_, i) => {
    const hour = Math.floor(i / 2);
    const minute = i % 2 === 0 ? '00' : '30';
    return `${String(hour).padStart(2, '0')}:${minute}`;
});

type TimeRange = { from: string; to: string };
type Availability = {
  [day: string]: TimeRange[];
};

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<Availability>({
    Monday: [{ from: '09:00', to: '11:00' }],
    Wednesday: [{ from: '10:00', to: '12:00' }, { from: '14:00', to: '16:00' }],
    Friday: [{ from: '09:00', to: '13:00' }],
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAddTimeRange = (day: string) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = [...daySlots, { from: '09:00', to: '10:00' }];
      return { ...prev, [day]: newDaySlots };
    });
  };

  const handleRemoveTimeRange = (day: string, index: number) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = daySlots.filter((_, i) => i !== index);
      const newAvailability = { ...prev, [day]: newDaySlots };
      if (newDaySlots.length === 0) {
        delete newAvailability[day];
      }
      return newAvailability;
    });
  };
  
  const handleTimeChange = (day: string, index: number, type: 'from' | 'to', value: string) => {
      setAvailability(prev => {
          const daySlots = [...(prev[day] || [])];
          daySlots[index][type] = value;
          return {...prev, [day]: daySlots};
      });
  }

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
  
  const handleCopyToOtherDays = (fromDay: string) => {
      const fromSlots = availability[fromDay];
      if (!fromSlots) return;

      const newAvailability = {...availability};
      daysOfWeek.forEach(day => {
          if (day !== fromDay) {
              newAvailability[day] = JSON.parse(JSON.stringify(fromSlots)); // deep copy
          }
      });
      setAvailability(newAvailability);
      toast({title: "Schedule Copied", description: `Copied ${fromDay}'s schedule to all other days.`})
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Availability</h1>
        <p className="text-muted-foreground mt-1">Set your weekly recurring teaching hours.</p>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Weekly Hours</CardTitle>
            <CardDescription>Define the time slots you are available for bookings each week.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {daysOfWeek.map(day => (
            <div key={day} className="flex flex-col md:flex-row md:items-start gap-4 p-4 border rounded-lg">
                <div className="w-full md:w-32 flex-shrink-0">
                    <h3 className="font-semibold">{day}</h3>
                    <Button variant="link" className="p-0 h-auto text-xs" onClick={() => handleCopyToOtherDays(day)}>Copy to all</Button>
                </div>
                <div className="flex-grow space-y-3">
                   {(availability[day] || []).length > 0 ? (
                       (availability[day] || []).map((range, index) => (
                           <div key={index} className="flex items-center gap-2">
                               <Select value={range.from} onValueChange={(value) => handleTimeChange(day, index, 'from', value)}>
                                   <SelectTrigger><SelectValue/></SelectTrigger>
                                   <SelectContent>
                                       {timeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                   </SelectContent>
                               </Select>
                               <span>-</span>
                               <Select value={range.to} onValueChange={(value) => handleTimeChange(day, index, 'to', value)}>
                                   <SelectTrigger><SelectValue/></SelectTrigger>
                                   <SelectContent>
                                       {timeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                   </SelectContent>
                               </Select>
                               <Button variant="ghost" size="icon" onClick={() => handleRemoveTimeRange(day, index)}>
                                   <Trash2 className="h-4 w-4 text-muted-foreground"/>
                               </Button>
                           </div>
                       ))
                   ) : (
                       <p className="text-sm text-muted-foreground pt-2">Unavailable</p>
                   )}
                   <Button variant="outline" size="sm" onClick={() => handleAddTimeRange(day)}>
                        <Plus className="mr-2 h-4 w-4"/> Add hours
                   </Button>
                </div>
            </div>
          ))}
          <div className="pt-6 flex justify-end">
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
