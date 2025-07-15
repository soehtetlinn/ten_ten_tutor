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

const timezones = [
  { value: 'UTC-12', label: '(GMT-12:00) International Date Line West' },
  { value: 'UTC-11', label: '(GMT-11:00) Coordinated Universal Time-11' },
  { value: 'UTC-10', label: '(GMT-10:00) Hawaii' },
  { value: 'UTC-9', label: '(GMT-09:00) Alaska' },
  { value: 'UTC-8', label: '(GMT-08:00) Pacific Time (US & Canada)' },
  { value: 'UTC-7', label: '(GMT-07:00) Mountain Time (US & Canada)' },
  { value: 'UTC-6', label: '(GMT-06:00) Central Time (US & Canada)' },
  { value: 'UTC-5', label: '(GMT-05:00) Eastern Time (US & Canada)' },
  { value: 'UTC-4', label: '(GMT-04:00) Atlantic Time (Canada)' },
  { value: 'UTC-3', label: '(GMT-03:00) Buenos Aires' },
  { value: 'UTC-2', label: '(GMT-02:00) Coordinated Universal Time-02' },
  { value: 'UTC-1', label: '(GMT-01:00) Azores' },
  { value: 'UTC+0', label: '(GMT+00:00) London, Dublin' },
  { value: 'UTC+1', label: '(GMT+01:00) Paris, Berlin, Rome' },
  { value: 'UTC+2', label: '(GMT+02:00) Athens, Cairo' },
  { value: 'UTC+3', label: '(GMT+03:00) Moscow, Istanbul' },
  { value: 'UTC+4', label: '(GMT+04:00) Dubai' },
  { value: 'UTC+5', label: '(GMT+05:00) Islamabad, Karachi' },
  { value: 'UTC+5.5', label: '(GMT+05:30) Mumbai, New Delhi' },
  { value: 'UTC+6', label: '(GMT+06:00) Dhaka' },
  { value: 'UTC+6.5', label: '(GMT+06:30) Yangon' },
  { value: 'UTC+7', label: '(GMT+07:00) Bangkok, Jakarta' },
  { value: 'UTC+8', label: '(GMT+08:00) Singapore, Hong Kong, Beijing' },
  { value: 'UTC+9', label: '(GMT+09:00) Tokyo, Seoul' },
  { value: 'UTC+10', label: '(GMT+10:00) Sydney, Guam' },
  { value: 'UTC+11', label: '(GMT+11:00) Solomon Islands' },
  { value: 'UTC+12', label: '(GMT+12:00) Auckland, Fiji' },
];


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
  const [selectedTimezone, setSelectedTimezone] = useState<string>('UTC+6.5');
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
    console.log("Saving availability:", { availability, timezone: selectedTimezone });
    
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
            <CardDescription>Define the time slots you are available for bookings each week. All times are in your selected timezone.</CardDescription>
             <div className="pt-4 max-w-sm">
                <Select value={selectedTimezone} onValueChange={setSelectedTimezone}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a timezone" />
                    </SelectTrigger>
                    <SelectContent>
                       {timezones.map(tz => (
                         <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                       ))}
                    </SelectContent>
                </Select>
            </div>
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
