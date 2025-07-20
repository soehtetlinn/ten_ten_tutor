// src/app/notifications/page.tsx
'use client'

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CheckCircle, PartyPopper, Bell, Settings, ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

const mockNotifications = [
    {
        id: 1,
        avatar: "https://placehold.co/100x100.png",
        title: "Booking confirmed!",
        description: "Your session with Dr. Aung Kyaw for SAT Math is confirmed for tomorrow at 10 AM.",
        time: "5m ago",
        read: false,
        icon: CheckCircle,
        iconClass: "text-green-500"
    },
    {
        id: 2,
        avatar: "https://placehold.co/100x100.png",
        title: "New course available",
        description: "Ma Thida just published a new course: 'Advanced IELTS Speaking'.",
        time: "2h ago",
        read: false,
        icon: PartyPopper,
        iconClass: "text-amber-500"
    },
    {
        id: 3,
        avatar: "https://placehold.co/100x100.png",
        title: "Welcome to Ten-Ten Tutor!",
        description: "Complete your profile to get personalized course recommendations.",
        time: "1d ago",
        read: true,
        icon: Bell,
        iconClass: "text-primary"
    }
];

export default function NotificationsPage() {
    // In a real app, these states would be managed via user settings
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(false);

    return (
        <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/"><ArrowLeft/></Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold font-headline">Notifications</h1>
                        <p className="text-muted-foreground mt-1">Manage your alerts and view recent activity.</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Activity</CardTitle>
                            </CardHeader>
                            <CardContent className="divide-y">
                                {mockNotifications.map(notif => (
                                    <div key={notif.id} className={cn("flex items-start gap-4 py-4", !notif.read && "bg-secondary/30 -mx-6 px-6")}>
                                        <div className="relative">
                                             <Avatar className="h-10 w-10">
                                                <AvatarImage src={notif.avatar} />
                                                <AvatarFallback><CheckCircle /></AvatarFallback>
                                            </Avatar>
                                            <div className={cn("absolute -bottom-1 -right-1 rounded-full p-1 bg-background", notif.iconClass)}>
                                               <notif.icon className="h-4 w-4 text-white" />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold">{notif.title}</p>
                                            <p className="text-sm text-muted-foreground">{notif.description}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">{notif.time}</p>
                                            {!notif.read && <div className="mt-1 w-2.5 h-2.5 rounded-full bg-primary ml-auto"></div>}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                             <CardFooter>
                                <Button variant="outline" className="w-full">Load More</Button>
                            </CardFooter>
                        </Card>
                    </div>
                    <div className="md:col-span-1">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Settings size={20}/> Settings</CardTitle>
                                <CardDescription>How you receive alerts.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between space-x-2 p-3 rounded-lg border">
                                    <Label htmlFor="email-notifications" className="font-medium">Email Notifications</Label>
                                    <Switch
                                        id="email-notifications"
                                        checked={emailNotifications}
                                        onCheckedChange={setEmailNotifications}
                                    />
                                </div>
                                <div className="flex items-center justify-between space-x-2 p-3 rounded-lg border">
                                    <Label htmlFor="push-notifications" className="font-medium">Push Notifications</Label>
                                    <Switch
                                        id="push-notifications"
                                        checked={pushNotifications}
                                        onCheckedChange={setPushNotifications}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">
                                    Push notifications require you to enable them in your browser settings first.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
