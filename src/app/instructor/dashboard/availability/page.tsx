
// src/app/instructor/dashboard/availability/page.tsx
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format, getDay, startOfDay, addDays, startOfWeek, parse, setHours, setMinutes, isEqual, addMinutes, startOfHour } from 'date-fns';
import { format as formatTz, toZonedTime } from 'date-fns-tz';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const timezones = [
    { value: 'Etc/GMT+12', label: '(GMT-12:00) International Date Line West' },
    { value: 'Etc/GMT+11', label: '(GMT-11:00) Coordinated Universal Time-11' },
    { value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii' },
    { value: 'America/Anchorage', label: '(GMT-09:00) Alaska' },
    { value: 'America/Los_Angeles', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'America/Denver', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'America/Chicago', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'America/New_York', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'America/Halifax', label: '(GMT-04:00) Atlantic Time (Canada)' },
    { value: 'America/Buenos_Aires', label: '(GMT-03:00) Buenos Aires' },
    { value: 'Etc/GMT+2', label: '(GMT-02:00) Coordinated Universal Time-02' },
    { value: 'Atlantic/Azores', label: '(GMT-01:00) Azores' },
    { value: 'Europe/London', label: '(GMT+00:00) London, Dublin' },
    { value: 'Europe/Paris', label: '(GMT+01:00) Paris, Berlin, Rome' },
    { value: 'Europe/Athens', label: '(GMT+02:00) Athens, Cairo' },
    { value: 'Europe/Moscow', label: '(GMT+03:00) Moscow, Istanbul' },
    { value: 'Asia/Dubai', label: '(GMT+04:00) Dubai' },
    { value: 'Asia/Karachi', label: '(GMT+05:00) Islamabad, Karachi' },
    { value: 'Asia/Kolkata', label: '(GMT+05:30) Mumbai, New Delhi' },
    { value: 'Asia/Dhaka', label: '(GMT+06:00) Dhaka' },
    { value: 'Asia/Yangon', label: '(GMT+06:30) Yangon' },
    { value: 'Asia/Bangkok', label: '(GMT+07:00) Bangkok, Jakarta' },
    { value: 'Asia/Singapore', label: '(GMT+08:00) Singapore, Hong Kong, Beijing' },
    { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo, Seoul' },
    { value: 'Australia/Sydney', label: '(GMT+10:00) Sydney, Guam' },
    { value: 'Pacific/Guadalcanal', label: '(GMT+11:00) Solomon Islands' },
    { value: 'Pacific/Auckland', label: '(GMT+12:00) Auckland, Fiji' },
];

type TimeRange = { from: string; to: string };
type Availability = {
  [day: string]: TimeRange[];
};

type DateOverride = {
  isUnavailable?: boolean;
  timeRanges: TimeRange[];
}
type Overrides = {
  [date: string]: DateOverride;
}

const mockAppointments = [
    { id: 1, studentName: "Aye Chan", courseTitle: "SAT Math", date: format(addDays(new Date(), 1), 'yyyy-MM-dd'), time: '10:00', status: 'confirmed' },
    { id: 2, studentName: "Min Htet", courseTitle: "IELTS Writing", date: format(addDays(new Date(), 2), 'yyyy-MM-dd'), time: '14:00', status: 'confirmed' },
    { id: 3, studentName: "Kaung Myat", courseTitle: "Calculus I", date: format(addDays(new Date(), 2), 'yyyy-MM-dd'), time: '11:00', status: 'pending' },
];


export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<Availability>({
    Monday: [{ from: '09:00', to: '11:00' }],
    Wednesday: [{ from: '10:00', to: '12:00' }, { from: '14:00', to: '16:00' }],
    Friday: [{ from: '09:00', to: '13:00' }],
  });
  const [overrides, setOverrides] = useState<Overrides>({});
  const [isLoading, setIsLoading] = useState(false);
  const [settingsTimezone, setSettingsTimezone] = useState<string>('Asia/Yangon');
  const [displayTimezone, setDisplayTimezone] = useState<string>('Asia/Yangon');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isClient, setIsClient] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    setSelectedDate(new Date());
    setOverrides({
        [format(addDays(new Date(), 4), 'yyyy-MM-dd')]: { timeRanges: [{from: '10:00', to: '12:00'}]}
    });
  }, []);

  const {timeSlots: displayTimeSlots} = useMemo(() => {
    if (!isClient) return { timeSlots: [] };
    const baseDate = startOfHour(new Date()); 
    const start = toZonedTime(baseDate, displayTimezone);
    start.setHours(0, 0, 0, 0);
    const slots = Array.from({ length: 48 }, (_, i) => addMinutes(start, i * 30));
    return { timeSlots: slots };
  }, [displayTimezone, isClient]);

  const {timeOptionsInZone: settingsTimeOptions} = useMemo(() => {
    if (!isClient) return { timeOptionsInZone: []};
    const baseDate = startOfHour(new Date()); 
    const start = toZonedTime(baseDate, settingsTimezone);
    start.setHours(0, 0, 0, 0);

    const slots = Array.from({ length: 48 }, (_, i) => addMinutes(start, i * 30));
    const options = slots.map(slot => formatTz(slot, 'HH:mm', { timeZone: settingsTimezone }));
    return { timeOptionsInZone: options };
  }, [settingsTimezone, isClient]);

  const handleWeeklyTimeChange = (day: string, index: number, type: 'from' | 'to', value: string) => {
      setAvailability(prev => {
          const daySlots = [...(prev[day] || [])];
          daySlots[index][type] = value;
          return {...prev, [day]: daySlots};
      });
  }

  const handleAddWeeklyTimeRange = (day: string) => {
    setAvailability(prev => {
      const daySlots = prev[day] || [];
      const newDaySlots = [...daySlots, { from: '09:00', to: '10:00' }];
      return { ...prev, [day]: newDaySlots };
    });
  };

  const handleRemoveWeeklyTimeRange = (day: string, index: number) => {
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

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  }
  
  const currentOverrideKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const dayOfWeekForSelectedDate = selectedDate ? daysOfWeek[getDay(selectedDate)] : '';
  const weeklyAvailabilityForSelectedDate = availability[dayOfWeekForSelectedDate] || [];

  const handleOverrideTimeChange = (dateKey: string, index: number, type: 'from' | 'to', value: string) => {
    setOverrides(prev => {
        const newOverrides = { ...prev };
        if (!newOverrides[dateKey] || !newOverrides[dateKey].timeRanges) {
            newOverrides[dateKey] = { timeRanges: [...weeklyAvailabilityForSelectedDate] };
        }
        const newTimeRanges = [...newOverrides[dateKey].timeRanges];
        newTimeRanges[index] = {
          ...newTimeRanges[index],
          [type]: value
        };
        newOverrides[dateKey] = {
          ...newOverrides[dateKey],
          timeRanges: newTimeRanges
        };
        return newOverrides;
    });
  }

  const handleAddOverrideTimeRange = (dateKey: string) => {
    setOverrides(prev => {
        const dateOverrides = prev[dateKey] ? { ...prev[dateKey] } : { timeRanges: [] };
        const currentRanges = dateOverrides.timeRanges.length > 0 || prev[dateKey] ? dateOverrides.timeRanges : weeklyAvailabilityForSelectedDate;
        dateOverrides.timeRanges = [...currentRanges, { from: '09:00', to: '10:00' }];
        return {...prev, [dateKey]: dateOverrides};
    });
  }

  const handleRemoveOverrideTimeRange = (dateKey: string, index: number) => {
    setOverrides(prev => {
        const dateOverrides = { ...(prev[dateKey] || { timeRanges: [] }) };
        dateOverrides.timeRanges = dateOverrides.timeRanges.filter((_, i) => i !== index);
        const newOverrides = { ...prev, [dateKey]: dateOverrides };
        if (dateOverrides.timeRanges.length === 0 && !dateOverrides.isUnavailable) {
            delete newOverrides[dateKey];
        }
        return newOverrides;
    });
  }

  const handleUnavailableToggle = (dateKey: string, checked: boolean) => {
       setOverrides(prev => {
            const dateOverrides = prev[dateKey] ? { ...prev[dateKey] } : { timeRanges: [] };
            dateOverrides.isUnavailable = checked;
            if(checked) {
                dateOverrides.timeRanges = [];
            }
            const newOverrides = { ...prev, [dateKey]: dateOverrides };
            if (dateOverrides.timeRanges.length === 0 && !dateOverrides.isUnavailable) {
                delete newOverrides[dateKey];
            }
            return newOverrides;
       });
  }

  const handleSaveChanges = async () => {
    setIsLoading(true);
    console.log("Saving availability:", { availability, overrides, timezone: settingsTimezone });
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    toast({
      title: 'Availability Updated!',
      description: 'Your schedule has been saved successfully.',
    });
  };
  
  const modifiedDays = useMemo(() => Object.keys(overrides).map(d => parse(d, 'yyyy-MM-dd', new Date())), [overrides]);
  const overrideForSelectedDate = overrides[currentOverrideKey];

  const timeRangesForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    if (overrideForSelectedDate) {
        return overrideForSelectedDate.timeRanges;
    }
    return weeklyAvailabilityForSelectedDate;
  }, [selectedDate, overrideForSelectedDate, weeklyAvailabilityForSelectedDate]);

  const isCurrentDateUnavailable = overrideForSelectedDate?.isUnavailable || false;

  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getAppointmentsForSlot = (slotDateTime: Date) => {
    return mockAppointments.filter(appt => {
      const apptDateTimeInDisplayZone = toZonedTime(`${appt.date} ${appt.time}`, displayTimezone);
      return isEqual(apptDateTimeInDisplayZone, slotDateTime);
    });
  }

  const isSlotAvailable = (slotDateTime: Date) => {
    const dateKey = formatTz(slotDateTime, 'yyyy-MM-dd', { timeZone: displayTimezone });
    const dayOfWeek = daysOfWeek[getDay(slotDateTime)];
    const timeToCheck = formatTz(slotDateTime, 'HH:mm', { timeZone: displayTimezone });
    
    const override = overrides[dateKey];

    const checkRanges = (ranges: TimeRange[]) => {
      return ranges.some(range => {
        return timeToCheck >= range.from && timeToCheck < range.to;
      });
    };

    if (override) {
      if (override.isUnavailable) return false;
      if (override.timeRanges.length > 0) return checkRanges(override.timeRanges);
    }

    const weeklyDayAvailability = availability[dayOfWeek];
    if (weeklyDayAvailability) {
      return checkRanges(weeklyDayAvailability);
    }

    return false;
  };
  
  if (!isClient) {
    return <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Availability</h1>
        <p className="text-muted-foreground mt-1">Set your weekly recurring hours and add specific date overrides.</p>
      </div>
      <Card><CardHeader><CardTitle>Loading Calendar...</CardTitle></CardHeader><CardContent><p>Please wait.</p></CardContent></Card>
    </div>;
  }

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline">My Availability</h1>
            <p className="text-muted-foreground mt-1">Your calendar automatically displays your saved weekly hours and date overrides.</p>
          </div>
      </div>

       <Card>
          <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                      <CardTitle>My Calendar</CardTitle>
                      <CardDescription>A view of your available hours and appointments.</CardDescription>
                  </div>
                   <div className="flex items-center gap-4">
                      <div className="w-full sm:w-64">
                          <Label>Display Timezone</Label>
                           <Select value={displayTimezone} onValueChange={setDisplayTimezone}>
                              <SelectTrigger><SelectValue/></SelectTrigger>
                              <SelectContent>
                                {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                              </SelectContent>
                          </Select>
                      </div>
                      <div className="flex items-center gap-2 self-end">
                          <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, -7))}><ChevronLeft /></Button>
                          <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 7))}><ChevronRight /></Button>
                          <Button variant="outline" onClick={() => setCurrentDate(new Date())}>Today</Button>
                      </div>
                   </div>
              </div>
          </CardHeader>
          <CardContent>
              <div className="overflow-x-auto">
                  <div className="grid grid-cols-[auto_repeat(7,1fr)] min-w-[800px] border-l border-t">
                      <div className="sticky left-0 bg-background z-10">&nbsp;</div>
                      {weekDays.map(day => (
                          <div key={day.toString()} className="text-center font-semibold p-2 border-b border-r">
                              <p className="text-sm text-muted-foreground">{format(day, 'EEE')}</p>
                              <p className="text-xl">{format(day, 'd')}</p>
                          </div>
                      ))}

                      {displayTimeSlots.map((slot, slotIndex) => {
                          const isHour = slot.getMinutes() === 0;
                          const displayedTime = formatTz(slot, 'HH:mm', { timeZone: displayTimezone });

                          return (
                            <div key={slotIndex} className="grid grid-cols-[auto_repeat(7,1fr)] contents">
                                <div className="text-xs text-muted-foreground text-right pr-2 -mt-2.5 sticky left-0 bg-background z-10 h-0 flex items-end justify-end">
                                    {isHour && <span className="relative -top-2">{displayedTime}</span>}
                                </div>
                                {weekDays.map((day, dayIndex) => {
                                    const currentSlotDateTime = toZonedTime(setHours(setMinutes(day, slot.getMinutes()), slot.getHours()), displayTimezone);
                                    
                                    const appointmentsInSlot = getAppointmentsForSlot(currentSlotDateTime);
                                    const available = isSlotAvailable(currentSlotDateTime) && appointmentsInSlot.length === 0;
                                    
                                    const cellClasses = `flex flex-col border-r border-b`;
                                    const timeSlotClasses = `h-8 flex-grow`;
                                    
                                    if (appointmentsInSlot.length > 0) {
                                        const appt = appointmentsInSlot[0];
                                        const isPending = appt.status === 'pending';
                                        return (
                                            <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                                                <div className={`${timeSlotClasses} p-1 text-xs ${isPending ? 'bg-amber-500/20 text-amber-900' : 'bg-primary/20 text-primary-foreground'}`}>
                                                  <p className="font-semibold">{appt.studentName}</p>
                                                  <p>{appt.courseTitle}</p>
                                                </div>
                                            </div>
                                        )
                                    }
                                    return (
                                        <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                                            <div className={`${timeSlotClasses} ${available ? 'bg-green-500/10' : ''}`}>
                                                &nbsp;
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                          )
                      })}
                  </div>
              </div>
               <div className="flex items-center gap-4 mt-4 text-sm">
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-green-500/10 border"/> Available</div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-primary/20 border"/> Confirmed</div>
                  <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-amber-500/20 border"/> Pending</div>
              </div>
          </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <CardTitle>Availability Settings</CardTitle>
              <CardDescription>Set your recurring weekly hours and add specific date overrides. All times are in your selected timezone.</CardDescription>
            </div>
            <div className="w-full sm:w-64">
                <Label>Timezone for Settings</Label>
                <Select value={settingsTimezone} onValueChange={setSettingsTimezone}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Weekly Hours</h3>
            <div className="space-y-6">
              {daysOfWeek.map(day => (
                <div key={day} className="flex flex-col md:flex-row md:items-start gap-4 p-4 border rounded-lg bg-secondary/50">
                    <div className="w-full md:w-32 flex-shrink-0">
                        <h3 className="font-semibold">{day}</h3>
                    </div>
                    <div className="flex-grow space-y-3">
                      {(availability[day] || []).length > 0 ? (
                          (availability[day] || []).map((range, index) => (
                              <div key={index} className="flex items-center gap-2">
                                  <Select value={range.from} onValueChange={(value) => handleWeeklyTimeChange(day, index, 'from', value)}>
                                      <SelectTrigger><SelectValue/></SelectTrigger>
                                      <SelectContent>
                                          {settingsTimeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                      </SelectContent>
                                  </Select>
                                  <span>-</span>
                                  <Select value={range.to} onValueChange={(value) => handleWeeklyTimeChange(day, index, 'to', value)}>
                                      <SelectTrigger><SelectValue/></SelectTrigger>
                                      <SelectContent>
                                          {settingsTimeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                      </SelectContent>
                                  </Select>
                                  <Button variant="ghost" size="icon" onClick={() => handleRemoveWeeklyTimeRange(day, index)}>
                                      <Trash2 className="h-4 w-4 text-muted-foreground"/>
                                  </Button>
                              </div>
                          ))
                      ) : (
                          <p className="text-sm text-muted-foreground pt-2">Unavailable</p>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleAddWeeklyTimeRange(day)}>
                            <Plus className="mr-2 h-4 w-4"/> Add hours
                      </Button>
                    </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-6">
             <h3 className="text-lg font-semibold mb-2">Date Overrides</h3>
            <div className="grid md:grid-cols-2 gap-8">
                <div className="flex justify-center">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleDateSelect}
                        disabled={(d) => d < startOfDay(new Date())}
                        modifiers={{ modified: modifiedDays }}
                        modifiersStyles={{ modified: { border: "2px solid hsl(var(--primary))", borderRadius: 'var(--radius)' } }}
                        className="rounded-md border"
                    />
                </div>
                <div className="space-y-4">
                    {selectedDate ? (
                        <div>
                            <h3 className="font-semibold text-lg mb-4">Editing for {format(selectedDate, 'PPP')}</h3>
                            
                            <div className="flex items-center space-x-2 mb-4 p-3 bg-secondary rounded-md">
                                <Label htmlFor={`unavailable-toggle-${currentOverrideKey}`}>I'm unavailable all day</Label>
                                <Switch 
                                    id={`unavailable-toggle-${currentOverrideKey}`} 
                                    checked={isCurrentDateUnavailable}
                                    onCheckedChange={(checked) => handleUnavailableToggle(currentOverrideKey, checked)}
                                />
                            </div>

                            {!isCurrentDateUnavailable && (
                              <div className="space-y-3">
                                    <h4 className="font-medium text-sm text-muted-foreground">What hours are you available?</h4>
                                    {timeRangesForSelectedDate.length > 0 ? (
                                        timeRangesForSelectedDate.map((range, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <Select value={range.from} onValueChange={(value) => handleOverrideTimeChange(currentOverrideKey, index, 'from', value)}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>
                                                        {settingsTimeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                <span>-</span>
                                                <Select value={range.to} onValueChange={(value) => handleOverrideTimeChange(currentOverrideKey, index, 'to', value)}>
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>
                                                        {settingsTimeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="ghost" size="icon" onClick={() => handleRemoveOverrideTimeRange(currentOverrideKey, index)}>
                                                    <Trash2 className="h-4 w-4 text-muted-foreground"/>
                                                </Button>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground pt-2">No specific hours set. Add available hours for this day.</p>
                                    )}
                                    <Button variant="outline" size="sm" onClick={() => handleAddOverrideTimeRange(currentOverrideKey)}>
                                        <Plus className="mr-2 h-4 w-4"/> Add hours
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center text-center h-full bg-secondary/50 rounded-lg p-8">
                            <div>
                                <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                                <p className="mt-2 text-muted-foreground">Select a date to set a custom schedule or block it off.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
          </div>
        </CardContent>
         <CardFooter className="pt-6 flex justify-end">
            <Button onClick={handleSaveChanges} disabled={isLoading} size="lg">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save All Changes
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
