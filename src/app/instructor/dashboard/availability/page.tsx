// src/app/instructor/dashboard/availability/page.tsx
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Calendar as CalendarIcon, Check, X, Pencil, Video } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format, getDay, startOfDay, addDays, startOfWeek, parse, setHours, setMinutes, isEqual, addMinutes, startOfHour, compareAsc, parseISO } from 'date-fns';
import { format as formatTz, toZonedTime, fromZonedTime } from 'date-fns-tz';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getInstructorById, updateInstructorProfile } from '@/lib/instructorService';
import type { Instructor, WeeklyAvailability, DateOverride, DateOverrides } from '@/lib/types';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';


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

// This is the Appointment type from the student's booking page
type Appointment = {
    id: number;
    courseId: string;
    courseTitle: string;
    studentId: string;
    studentName: string;
    studentAvatar: string;
    date: string;
    time: string;
    status: 'pending' | 'confirmed' | 'declined';
}


export default function AvailabilityPage() {
  const [user, setUser] = useState<User | null>(null);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availability, setAvailability] = useState<WeeklyAvailability>({});
  const [overrides, setOverrides] = useState<DateOverrides>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settingsTimezone, setSettingsTimezone] = useState<string>('Asia/Yangon');
  const [displayTimezone, setDisplayTimezone] = useState<string>('Asia/Yangon');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);
  
  const { toast } = useToast();
  
  // Load appointments from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
        const storedAppointments = localStorage.getItem('appointments');
        if (storedAppointments) {
            setAppointments(JSON.parse(storedAppointments));
        } else {
            setAppointments([]); // Default to empty array
        }
        setIsClient(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      if (currentUser) {
        setUser(currentUser);
        const fetchedInstructor = await getInstructorById(currentUser.uid);
        if (fetchedInstructor) {
          setInstructor(fetchedInstructor);
          setAvailability(fetchedInstructor.weeklyAvailability || {});
          setOverrides(fetchedInstructor.dateOverrides || {});
          const instructorTimezone = fetchedInstructor.timezone || 'Asia/Yangon';
          setSettingsTimezone(instructorTimezone);
          setDisplayTimezone(instructorTimezone);
          setSelectedDate(new Date());
        }
      } else {
        setUser(null);
        setInstructor(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAppointmentAction = (appointmentId: number, newStatus: 'confirmed' | 'declined') => {
      let updatedAppointments = [...appointments];

      if (newStatus === 'declined') {
          // A declined request is removed entirely.
          updatedAppointments = appointments.filter(appt => appt.id !== appointmentId);
      } else {
          // A confirmed request has its status updated.
          updatedAppointments = appointments.map(appt => 
              appt.id === appointmentId ? { ...appt, status: newStatus } : appt
          );
      }
      
      setAppointments(updatedAppointments);
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments));

      toast({
        title: `Request ${newStatus}!`,
        description: `The appointment has been ${newStatus}.`,
      });
  }

  const settingsTimeOptions = useMemo(() => {
    if (!isClient) return [];
    const baseDate = startOfHour(new Date()); 
    const start = toZonedTime(baseDate, settingsTimezone);
    start.setHours(0, 0, 0, 0);
    const slots = Array.from({ length: 48 }, (_, i) => addMinutes(start, i * 30));
    return slots.map(slot => formatTz(slot, 'HH:mm', { timeZone: settingsTimezone }));
  }, [settingsTimezone, isClient]);

  const handleWeeklyTimeChange = (day: string, index: number, type: 'from' | 'to', value: string) => {
      setAvailability(prev => {
          const daySlots = [...(prev[day as keyof WeeklyAvailability] || [])];
          daySlots[index][type] = value;
          return {...prev, [day]: daySlots};
      });
  }

  const handleAddWeeklyTimeRange = (day: string) => {
    setAvailability(prev => {
      const daySlots = prev[day as keyof WeeklyAvailability] || [];
      const newDaySlots = [...daySlots, { from: '09:00', to: '10:00' }];
      return { ...prev, [day]: newDaySlots };
    });
  };

  const handleRemoveWeeklyTimeRange = (day: string, index: number) => {
    setAvailability(prev => {
      const daySlots = prev[day as keyof WeeklyAvailability] || [];
      const newDaySlots = daySlots.filter((_, i) => i !== index);
      const newAvailability = { ...prev };
      if (newDaySlots.length === 0) {
        delete newAvailability[day as keyof WeeklyAvailability];
      } else {
        newAvailability[day as keyof WeeklyAvailability] = newDaySlots;
      }
      return newAvailability;
    });
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  }
  
  const currentOverrideKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const dayOfWeekForSelectedDate = selectedDate ? daysOfWeek[getDay(selectedDate)] : '';
  const weeklyAvailabilityForSelectedDate = availability[dayOfWeekForSelectedDate as keyof WeeklyAvailability] || [];

  const handleOverrideTimeChange = (dateKey: string, index: number, type: 'from' | 'to', value: string) => {
    setOverrides(prev => {
        const newOverrides = { ...prev };
        if (!newOverrides[dateKey] || !newOverrides[dateKey].timeRanges) {
            newOverrides[dateKey] = { timeRanges: [...weeklyAvailabilityForSelectedDate] };
        }
        const newTimeRanges = [...newOverrides[dateKey].timeRanges];
        newTimeRanges[index] = { ...newTimeRanges[index], [type]: value };
        newOverrides[dateKey] = { ...newOverrides[dateKey], timeRanges: newTimeRanges };
        return newOverrides;
    });
  }

  const handleAddOverrideTimeRange = (dateKey: string) => {
    setOverrides(prev => {
        const dateOverrides = prev[dateKey] ? { ...prev[dateKey] } : { timeRanges: [] };
        const currentRanges = (dateOverrides.timeRanges && dateOverrides.timeRanges.length > 0) || prev[dateKey] ? dateOverrides.timeRanges! : weeklyAvailabilityForSelectedDate;
        dateOverrides.timeRanges = [...currentRanges, { from: '09:00', to: '10:00' }];
        return {...prev, [dateKey]: dateOverrides};
    });
  }

  const handleRemoveOverrideTimeRange = (dateKey: string, index: number) => {
    setOverrides(prev => {
        const dateOverrides = { ...(prev[dateKey] || { timeRanges: [] }) };
        dateOverrides.timeRanges = dateOverrides.timeRanges!.filter((_, i) => i !== index);
        const newOverrides = { ...prev, [dateKey]: dateOverrides };
        if (dateOverrides.timeRanges!.length === 0 && !dateOverrides.isUnavailable) {
            delete newOverrides[dateKey];
        }
        return newOverrides;
    });
  }

  const handleUnavailableToggle = (dateKey: string, checked: boolean) => {
       setOverrides(prev => {
            const dateOverrides: DateOverride = prev[dateKey] ? { ...prev[dateKey] } : { timeRanges: [] };
            dateOverrides.isUnavailable = checked;
            if(checked) { dateOverrides.timeRanges = []; }
            const newOverrides = { ...prev, [dateKey]: dateOverrides };
            if (dateOverrides.timeRanges?.length === 0 && !dateOverrides.isUnavailable) {
                delete newOverrides[dateKey];
            }
            return newOverrides;
       });
  }

  const handleSaveChanges = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateInstructorProfile(user.uid, {
        weeklyAvailability: availability,
        dateOverrides: overrides,
        timezone: settingsTimezone,
      });
      toast({
        title: 'Availability Updated!',
        description: 'Your schedule has been saved successfully.',
      });
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Could not save your schedule. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const modifiedDays = useMemo(() => Object.keys(overrides).map(d => parse(d, 'yyyy-MM-dd', new Date())), [overrides]);
  const overrideForSelectedDate = overrides[currentOverrideKey];

  const timeRangesForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    if (overrideForSelectedDate?.timeRanges) {
        return overrideForSelectedDate.timeRanges;
    }
    return weeklyAvailabilityForSelectedDate;
  }, [selectedDate, overrideForSelectedDate, weeklyAvailabilityForSelectedDate]);

  const isCurrentDateUnavailable = overrideForSelectedDate?.isUnavailable || false;
  
  const pendingAppointments = useMemo(() => appointments
    .filter(a => a.status === 'pending')
    .sort((a,b) => compareAsc(parse(`${a.date} ${a.time}`, 'yyyy-MM-dd HH:mm', new Date()), parse(`${b.date} ${b.time}`, 'yyyy-MM-dd HH:mm', new Date()))),
    [appointments]
  );
  
  const upcomingAppointments = useMemo(() => appointments
    .filter(a => a.status === 'confirmed' && parseISO(`${a.date}T00:00:00`) >= startOfDay(new Date()) )
    .sort((a,b) => compareAsc(parse(`${a.date} ${a.time}`, 'yyyy-MM-dd HH:mm', new Date()), parse(`${b.date} ${b.time}`, 'yyyy-MM-dd HH:mm', new Date()))),
    [appointments]
  );
  
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());
  const bookedDays = useMemo(() => upcomingAppointments.map(a => parseISO(`${a.date}T00:00:00`)), [upcomingAppointments]);
  
  const appointmentsOnSelectedDate = useMemo(() => {
    if (!calendarDate) return [];
    const dateKey = format(calendarDate, 'yyyy-MM-dd');
    return upcomingAppointments.filter(a => a.date === dateKey);
  }, [calendarDate, upcomingAppointments]);

  if (!isClient || isLoading) {
    return <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Please Log In</h2>
        <p className="mt-2 text-muted-foreground">You need to be logged in to manage your availability.</p>
        <Button asChild className="mt-4"><Link href="/instructor/login">Go to Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-headline">My Availability</h1>
            <p className="text-muted-foreground mt-1">Manage your weekly hours, overrides, and appointment requests.</p>
          </div>
          <div className="w-full sm:w-64">
            <Label>Display Timezone</Label>
            <Select value={displayTimezone} onValueChange={setDisplayTimezone}>
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                    {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* This section is commented out as requested */}
          {/*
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
                            
                            const appointmentInSlot = getAppointmentForSlot(currentSlotDateTime);
                            const available = isSlotAvailable(currentSlotDateTime) && !appointmentInSlot;
                            
                            const cellClasses = `relative flex flex-col border-r border-b`;
                            const timeSlotClasses = `h-10 flex-grow`;
                            
                            if (appointmentInSlot) {
                                return (
                                <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                                    <div className={`${timeSlotClasses} p-1 text-xs ${appointmentInSlot.status === 'confirmed' ? 'bg-primary/20' : 'bg-amber-500/20'} text-primary-foreground overflow-hidden`}>
                                        <p className="font-semibold">{appointmentInSlot.studentName}</p>
                                        <p className="text-primary-foreground/80 truncate">{appointmentInSlot.courseTitle}</p>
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
          */}
        </div>
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Upcoming Appointments</CardTitle>
                    <CardDescription>Your next confirmed classes, sorted by date.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-72">
                        {upcomingAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingAppointments.map(appt => {
                                    const naiveDateTime = parse(`${appt.date} ${appt.time}`, 'yyyy-MM-dd HH:mm', new Date());
                                    const instructorTimezone = instructor?.timezone || 'Asia/Yangon';
                                    const zonedApptTime = toZonedTime(naiveDateTime, instructorTimezone);
                                    return (
                                        <div key={appt.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                                            <Avatar className="h-10 w-10 mt-1">
                                                <AvatarImage src={appt.studentAvatar} data-ai-hint="person" />
                                                <AvatarFallback>{appt.studentName.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="font-semibold">{appt.studentName}</p>
                                                <Link href={`/instructor/courses/${appt.courseId}/edit`} className="text-sm text-primary hover:underline">
                                                  {appt.courseTitle}
                                                </Link>
                                                <p className="text-sm text-muted-foreground">{formatTz(zonedApptTime, 'eeee, MMM d \'at\' p', { timeZone: displayTimezone })}</p>
                                            </div>
                                             <Button size="icon" variant="ghost" className="h-8 w-8 mt-1"><Video size={16}/></Button>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No upcoming appointments.</p>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                            <CardTitle>Upcoming Schedule</CardTitle>
                            <CardDescription>Your confirmed classes.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Calendar
                        mode="single"
                        selected={calendarDate}
                        onSelect={setCalendarDate}
                        modifiers={{ booked: bookedDays }}
                        modifiersStyles={{ booked: { border: "2px solid hsl(var(--primary))" } }}
                        className="rounded-md border"
                    />
                    <div className="mt-4 space-y-2">
                        <h4 className="font-semibold text-center">{calendarDate ? format(calendarDate, 'eeee, MMM d') : 'Select a date'}</h4>
                        {appointmentsOnSelectedDate.length > 0 ? (
                           appointmentsOnSelectedDate.map(appt => {
                                const naiveDateTime = parse(`${appt.date} ${appt.time}`, 'yyyy-MM-dd HH:mm', new Date());
                                const instructorTimezone = instructor?.timezone || 'Asia/Yangon';
                                const zonedApptTime = toZonedTime(naiveDateTime, instructorTimezone);
                                return (
                                <div key={appt.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                                    <Avatar className="h-10 w-10 mt-1">
                                        <AvatarImage src={appt.studentAvatar} data-ai-hint="person" />
                                        <AvatarFallback>{appt.studentName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-semibold">{appt.studentName}</p>
                                        <Link href={`/instructor/courses/${appt.courseId}/edit`} className="text-sm text-primary hover:underline">
                                          {appt.courseTitle}
                                        </Link>
                                        <p className="text-sm text-muted-foreground">{formatTz(zonedApptTime, 'p', { timeZone: displayTimezone })}</p>
                                    </div>
                                </div>
                            )})
                        ) : (
                           <p className="text-sm text-muted-foreground text-center py-4">No appointments on this date.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
          <Card>
              <CardHeader>
                  <CardTitle>Pending Appointments</CardTitle>
                  <CardDescription>New requests to approve.</CardDescription>
              </CardHeader>
              <CardContent>
                  {pendingAppointments.length > 0 ? (
                      <div className="space-y-4">
                          {pendingAppointments.map(appt => {
                              const naiveDateTime = parse(`${appt.date} ${appt.time}`, 'yyyy-MM-dd HH:mm', new Date());
                              const instructorTimezone = instructor?.timezone || 'Asia/Yangon';
                              const zonedApptTime = toZonedTime(naiveDateTime, instructorTimezone);
                              return(
                              <div key={appt.id} className="flex flex-col gap-3 p-3 rounded-lg bg-secondary/50">
                                  <div className="flex items-center gap-3">
                                      <Avatar className="h-10 w-10">
                                          <AvatarImage src={appt.studentAvatar} data-ai-hint="person" />
                                          <AvatarFallback>{appt.studentName.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1">
                                          <p className="font-semibold">{appt.studentName}</p>
                                          <p className="text-sm text-muted-foreground">{appt.courseTitle}</p>
                                      </div>
                                  </div>
                                  <p className="text-sm text-center font-medium py-1">{formatTz(zonedApptTime, 'eeee, MMM d \'at\' p', { timeZone: displayTimezone })}</p>
                                   <div className="flex flex-wrap gap-2">
                                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleAppointmentAction(appt.id, 'confirmed')}><Check size={16} className="text-green-500"/></Button>
                                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleAppointmentAction(appt.id, 'declined')}><X size={16} className="text-destructive"/></Button>
                                  </div>
                              </div>
                              )
                          })}
                      </div>
                  ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No pending requests.</p>
                  )}
              </CardContent>
          </Card>
        </div>
      </div>
      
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
                      {(availability[day as keyof WeeklyAvailability] || []).length > 0 ? (
                          (availability[day as keyof WeeklyAvailability] || []).map((range, index) => (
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
                            
                            <div className="flex items-center space-x-2 mb-4 p-3 bg-secondary/50 rounded-md">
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
            <Button onClick={handleSaveChanges} disabled={isSaving} size="lg">
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save All Changes
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
