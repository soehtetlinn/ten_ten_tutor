// src/app/notifications/page.tsx
'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CheckCircle, PartyPopper, Bell, Settings, ArrowLeft, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, messaging } from "@/lib/firebase";
import { getToken } from "firebase/messaging";
import { useToast } from '@/hooks/use-toast';
import { updateStudentProfile } from '@/lib/studentService';
import { getStudentById } from '@/lib/studentService';

const mockNotifications: any[] = [];

// Your VAPID key is now loaded from environment variables
const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;


export default function NotificationsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(false);
    const [isPushLoading, setIsPushLoading] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                const student = await getStudentById(currentUser.uid);
                // Check if a token already exists to set the initial switch state
                if (student?.fcmToken) {
                    setPushNotifications(true);
                }
            }
        });
        return () => unsubscribe();
    }, []);

    const handlePushNotificationToggle = async (checked: boolean) => {
        const messagingInstance = await messaging;
        if (!user || !messagingInstance) {
            toast({
                title: 'Error',
                description: 'Could not initialize notifications. Your browser may not be supported.',
                variant: 'destructive',
            });
            return;
        }

        setIsPushLoading(true);

        if (checked) {
            // Request permission and get token
            try {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                    if (!VAPID_KEY || VAPID_KEY.includes("your-vapid-key")) {
                        console.error("VAPID key is missing from .env.local file.");
                         toast({
                            title: 'Configuration Error',
                            description: 'The VAPID key for push notifications is not set in your .env.local file.',
                            variant: 'destructive',
                        });
                        setIsPushLoading(false);
                        return;
                    }
                    const fcmToken = await getToken(messagingInstance, {
                        vapidKey: VAPID_KEY,
                    });

                    if (fcmToken) {
                        await updateStudentProfile(user.uid, { fcmToken });
                        setPushNotifications(true);
                        toast({
                            title: 'Notifications Enabled',
                            description: 'You will now receive push notifications.',
                        });
                    } else {
                         toast({
                            title: 'Token Error',
                            description: 'Could not get notification token. Please ensure your browser supports push notifications and try refreshing.',
                            variant: 'destructive',
                        });
                    }
                } else {
                     toast({
                        title: 'Permission Denied',
                        description: 'You have denied notification permissions. Please enable them in your browser settings if you change your mind.',
                        variant: 'destructive',
                    });
                }
            } catch (error) {
                console.error('Error getting notification token:', error);
                toast({
                    title: 'Error',
                    description: 'An error occurred while enabling notifications. Please check your VAPID key and configuration.',
                    variant: 'destructive',
                });
            }
        } else {
            // Logic to disable notifications (e.g., remove token from Firestore)
            await updateStudentProfile(user.uid, { fcmToken: '' }); // Clear the token
            setPushNotifications(false);
            toast({
                title: 'Notifications Disabled',
                description: 'You will no longer receive push notifications.',
            });
        }
        setIsPushLoading(false);
    };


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
                            <CardContent>
                                {mockNotifications.length > 0 ? (
                                    <div className="divide-y">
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
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground">
                                        <Bell className="mx-auto h-12 w-12 mb-4" />
                                        <p>You have no new notifications.</p>
                                    </div>
                                )}
                            </CardContent>
                             {mockNotifications.length > 0 && (
                                <CardFooter>
                                    <Button variant="outline" className="w-full">Load More</Button>
                                </CardFooter>
                            )}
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
                                    {isPushLoading ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                        <Switch
                                            id="push-notifications"
                                            checked={pushNotifications}
                                            onCheckedChange={handlePushNotificationToggle}
                                            disabled={!user}
                                        />
                                    )}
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
