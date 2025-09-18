// src/app/notifications/page.tsx
"use client"

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { auth, app as firebaseApp } from '@/lib/firebase';
import { Loader2, Bell, BellOff, Copy } from 'lucide-react';
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getInstructorById } from '@/lib/instructorService';
import Link from 'next/link';

export default function NotificationsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isTokenLoading, setIsTokenLoading] = useState(false);
    const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'loading'>('loading');
    const [fcmToken, setFcmToken] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setIsLoading(true);
            if (currentUser) {
                setUser(currentUser);
                // The concept of a "student" is removed, so we check for an instructor profile
                const instructor = await getInstructorById(currentUser.uid);
                // We need to add fcmToken to instructor type, but for now we can cast
                setFcmToken((instructor as any)?.fcmToken || null);
            } else {
                setUser(null);
            }
            if (typeof window !== 'undefined' && 'Notification' in window) {
                setNotificationPermission(Notification.permission);
            } else {
                setNotificationPermission('denied'); // Assume denied if not supported
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const setupMessaging = async () => {
            const messaging = getMessaging(firebaseApp);
            onMessage(messaging, (payload) => {
                console.log('Message received. ', payload);
                toast({
                    title: payload.notification?.title,
                    description: payload.notification?.body,
                });
            });
        };
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            setupMessaging();
        }
    }, [toast]);

    const requestPermissionAndGetToken = async () => {
        if (!user) {
             toast({ title: 'Please log in', description: 'You must be logged in to enable notifications.', variant: 'destructive' });
             return;
        }

        if (notificationPermission === 'granted' && fcmToken) {
            toast({ title: 'Already enabled!', description: 'You are all set to receive notifications.' });
            return;
        }

        setIsTokenLoading(true);

        try {
            const permission = await Notification.requestPermission();
            setNotificationPermission(permission);

            if (permission === 'granted') {
                const messaging = getMessaging(firebaseApp);
                const currentToken = await getToken(messaging, { vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY });
                if (currentToken) {
                    setFcmToken(currentToken);
                    // Save the token to the user's profile in Firestore (assuming instructor)
                    const userRef = doc(db, 'instructors', user.uid);
                    await updateDoc(userRef, { fcmToken: currentToken });
                    toast({ title: 'Notifications Enabled!', description: 'You will now receive updates.' });
                } else {
                    toast({ title: 'Could not get token', description: 'Please try again later.', variant: 'destructive' });
                }
            } else {
                 toast({ title: 'Permission Denied', description: 'You will not receive notifications. You can enable them in your browser settings.', variant: 'destructive' });
            }
        } catch (error) {
            console.error('An error occurred while retrieving token. ', error);
            toast({ title: 'Error', description: 'An error occurred while enabling notifications.', variant: 'destructive' });
        } finally {
            setIsTokenLoading(false);
        }
    };

    const copyToken = () => {
        if (fcmToken) {
            navigator.clipboard.writeText(fcmToken);
            toast({ title: 'Token Copied!', description: 'FCM token has been copied to your clipboard.' });
        }
    };
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-center">
                <h2 className="text-2xl font-semibold">Please Log In</h2>
                <p className="mt-2 text-muted-foreground">You need to be logged in to manage your notification settings.</p>
                <Button asChild className="mt-4"><Link href="/instructor/login">Go to Login</Link></Button>
            </div>
        );
    }
    
    return (
        <div className="container max-w-2xl mx-auto py-12">
            <h1 className="text-3xl font-bold font-headline mb-4">Notification Settings</h1>
            <p className="text-muted-foreground mb-8">
                Enable push notifications to receive important updates.
            </p>

            <Card>
                <CardHeader>
                    <CardTitle>Push Notifications</CardTitle>
                    <CardDescription>
                        Enable push notifications in your browser to receive real-time alerts.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {notificationPermission === 'granted' && fcmToken ? (
                        <div className="p-4 rounded-md bg-green-500/10 text-green-700 border border-green-500/20 flex items-center gap-4">
                            <Bell className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Notifications are enabled.</p>
                                <p className="text-sm">You're all set to receive updates!</p>
                            </div>
                        </div>
                    ) : notificationPermission === 'denied' ? (
                        <div className="p-4 rounded-md bg-destructive/10 text-destructive border border-destructive/20 flex items-center gap-4">
                            <BellOff className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Notifications are disabled.</p>
                                <p className="text-sm">You have blocked notifications. To receive them, please enable them in your browser settings and then click the button below.</p>
                            </div>
                        </div>
                    ) : (
                         <div className="p-4 rounded-md bg-secondary text-secondary-foreground flex items-center gap-4">
                            <Bell className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Enable notifications to stay in the loop.</p>
                            </div>
                        </div>
                    )}

                    <Button 
                        onClick={requestPermissionAndGetToken} 
                        disabled={isTokenLoading || (notificationPermission === 'granted' && !!fcmToken)}
                        className="w-full"
                        size="lg"
                    >
                        {isTokenLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Bell className="mr-2 h-4 w-4" />
                        )}
                        {notificationPermission === 'granted' && !!fcmToken ? 'Notifications Already Enabled' : 'Enable Browser Notifications'}
                    </Button>

                    {fcmToken && (
                        <div className="space-y-2 pt-4 border-t">
                            <p className="text-sm text-muted-foreground">Your unique notification token (for testing):</p>
                            <div className="flex items-center gap-2">
                                <p className="text-xs font-mono p-2 bg-secondary rounded-md break-all">{fcmToken}</p>
                                <Button variant="outline" size="icon" onClick={copyToken}><Copy className="h-4 w-4"/></Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
