// src/app/instructor/dashboard/availability/page.tsx
"use client";

import { useState, memo, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, Calendar as CalendarIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';


const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const baseTimeSlots = Array.from({ length: 48 }, (_, i) => {
    const hour = Math.floor(i / 2);
    const minute = i % 2 === 0 ? '00' : '30';
    return `${String(hour).padStart(2, '0')}:${minute}`;
});

// A more representative list of timezones
const timezones = [
  "UTC-12:00", "UTC-11:00", "UTC-10:00", "UTC-09:00", "UTC-08:00",
  "UTC-07:00", "UTC-06:00", "UTC-05:00", "UTC-04:00", "UTC-03:00",
  "UTC-02:00", "UTC-01:00", "UTC+00:00", "UTC+01:00", "UTC+02:00",
  "UTC+03:00", "UTC+04:00", "UTC+05:00", "UTC+05:30", "UTC+05:45",
  "UTC+06:00", "UTC+06:30", "UTC+07:00", "UTC+08:00", "UTC+08:45",
  "UTC+09:00", "UTC+09:30", "UTC+10:00", "UTC+10:30", "UTC+11:00",
  "UTC+12:00", "UTC+12:45", "UTC+13:00", "UTC+14:00"
];

const parseTimezoneOffset = (tz: string): number => {
    const parts = tz.replace('UTC', '').split(':');
    const hour = parseInt(parts[0], 10);
    const minute = parts[1] ? parseInt(parts[1], 10) : 0;
    return hour + minute / 60;
};


type Availability = {
  [day: string]: string[];
};

// Memoized TimeSlot component to prevent unnecessary re-renders
const TimeSlot = memo(function TimeSlot({ day, time, isAvailable, onSlotClick }: { day: string; time: string; isAvailable: boolean; onSlotClick: (day: string, time: string) => void; }) {
    return (
        <TableCell className="p-0 h-8">
            <button
                onClick={() => onSlotClick(day, time)}
                className={cn(
                    'w-full h-full border-b border-r transition-colors',
                    isAvailable ? 'bg-primary/80 hover:bg-primary' : 'bg-card hover:bg-secondary'
                )}
                aria-label={`Set availability for ${day} at ${time}`}
            />
        </TableCell>
    );
});


export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<Availability>({
    Monday: ['09:00', '09:30', '10:00', '10:30'],
    Wednesday: ['10:00', '14:00', '14:30', '15:00'],
    Friday: ['09:00', '13:00', '13:30'],
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [selectedTimezone, setSelectedTimezone] = useState("UTC+06:30");
  const [daysToApply, setDaysToApply] = useState<string[]>([]);

  const timeSlots = useMemo(() => {
    const baseOffset = parseTimezoneOffset("UTC+06:30");
    const currentOffset = parseTimezoneOffset(selectedTimezone);
    const diff = currentOffset - baseOffset; // in hours
    
    const diffSlots = diff * 2; // number of 30-min slots to shift

    const newTimeSlots = [...baseTimeSlots];
    if (diffSlots > 0) { // Shift left
        const removed = newTimeSlots.splice(0, diffSlots);
        newTimeSlots.push(...removed);
    } else if (diffSlots < 0) { // Shift right
        const removed = newTimeSlots.splice(newTimeSlots.length + diffSlots, -diffSlots);
        newTimeSlots.unshift(...removed);
    }
    
    return newTimeSlots;
  }, [selectedTimezone]);

  const handleTimeSlotClick = (day: string, time: string) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = daySlots.includes(time)
        ? daySlots.filter(t => t !== time)
        : [...daySlots, time].sort((a, b) => a.localeCompare(b));
      
      const newAvailability = { ...prev, [day]: newDaySlots };
       if (newDaySlots.length === 0) {
        delete newAvailability[day];
      }
      return newAvailability;
    });
  };
  
  const handleApplyToDays = (fromDay: string) => {
      const fromDaySlots = availability[fromDay] || [];
      const newAvailability = {...availability};
      daysToApply.forEach(day => {
          newAvailability[day] = [...fromDaySlots];
      });
      setAvailability(newAvailability);
      toast({ title: 'Schedule Copied', description: `Copied ${fromDay}'s schedule to selected days.` });
      setDaysToApply([]); // Reset after applying
  };

  const handleSaveChanges = async () => {
    setIsLoading(true);
    // In a real app, you would save this to your database.
    console.log("Saving availability:", availability);
    console.log("Timezone:", selectedTimezone);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    toast({
      title: 'Availability Updated!',
      description: 'Your schedule has been saved successfully.',
    });
  };

  const handleConnectGoogleCalendar = () => {
      // This is where you would initiate the OAuth 2.0 flow.
      // For now, we'll just show a toast.
      toast({
          title: "Feature Coming Soon!",
          description: "Google Calendar integration is under development."
      });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Availability</h1>
        <p className="text-muted-foreground mt-1">Set your weekly teaching schedule. Students will be able to book these times.</p>
      </div>
      
       <Card>
        <CardHeader>
            <CardTitle>Schedule Settings</CardTitle>
            <CardDescription>Configure your timezone and connect your calendar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="max-w-xs">
            <p className="text-sm font-medium mb-2">Time Zone</p>
            <Select value={selectedTimezone} onValueChange={setSelectedTimezone}>
                <SelectTrigger>
                    <SelectValue placeholder="Select your time zone" />
                </SelectTrigger>
                <SelectContent>
                    {timezones.map(tz => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
          <div>
              <p className="text-sm font-medium mb-2">Calendar Integration</p>
              <p className="text-sm text-muted-foreground mb-3">Automatically sync your availability with your Google Calendar.</p>
              <Button variant="outline" onClick={handleConnectGoogleCalendar}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  Connect Google Calendar
              </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Weekly Hours</CardTitle>
            <CardDescription>Click on a time slot to mark it as available. This schedule will be used if a calendar is not connected.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-24 min-w-24 text-center sticky left-0 bg-card z-10 border-r">Time</TableHead>
                        {daysOfWeek.map(day => (
                            <TableHead key={day} className="text-center w-28 min-w-28">
                                <div className="flex items-center justify-center gap-2">
                                    <span>{day}</span>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-6 w-6">
                                                <Copy className="h-3 w-3" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <div className="p-2 text-sm font-medium">Copy {day}'s hours to...</div>
                                            {daysOfWeek.filter(d => d !== day).map(d => (
                                                <DropdownMenuItem key={d} onSelect={(e) => e.preventDefault()}>
                                                    <Checkbox
                                                      id={`check-${day}-${d}`}
                                                      checked={daysToApply.includes(d)}
                                                      onCheckedChange={(checked) => {
                                                        setDaysToApply(prev => 
                                                          checked ? [...prev, d] : prev.filter(dayToApply => dayToApply !== d)
                                                        );
                                                      }}
                                                      className="mr-2"
                                                    />
                                                    <label htmlFor={`check-${day}-${d}`}>{d}</label>
                                                </DropdownMenuItem>
                                            ))}
                                             <Button className="w-full mt-2" size="sm" onClick={() => handleApplyToDays(day)} disabled={daysToApply.length === 0}>
                                                Apply
                                            </Button>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {timeSlots.map(time => (
                        <TableRow key={time}>
                             <TableCell className="font-mono text-xs text-muted-foreground text-center sticky left-0 bg-card z-10 border-r">
                                {time.endsWith(':00') ? time : ''}
                            </TableCell>
                            {daysOfWeek.map(day => {
                                const isAvailable = availability[day]?.includes(time);
                                return (
                                    <TimeSlot
                                        key={`${day}-${time}`}
                                        day={day}
                                        time={time}
                                        isAvailable={!!isAvailable}
                                        onSlotClick={handleTimeSlotClick}
                                    />
                                )
                            })}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </div>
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
