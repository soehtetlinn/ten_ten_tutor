// src/app/student/dashboard/chat/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Send, MessageSquare, Loader2 } from 'lucide-react';
import type { Conversation, Message, Instructor } from '@/lib/types';
import { format, isToday, isYesterday } from 'date-fns';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from "next/link";
import { getAllInstructors } from '@/lib/instructorService';

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<{[key: string]: Message[]}>({});
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const fetchedInstructors = await getAllInstructors();
        setInstructors(fetchedInstructors);
        // Here you would fetch real conversation data
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const currentUserId = user?.uid;

  const selectedConversation = conversations.find(c => c.id === selectedConversationId);
  const selectedMessages = selectedConversationId ? messages[selectedConversationId] || [] : [];
  
  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
  };
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversationId || !currentUserId) return;
    
    const newMsg: Message = {
        id: `msg_${Date.now()}`,
        conversationId: selectedConversationId,
        senderId: currentUserId,
        content: newMessage,
        timestamp: new Date().toISOString()
    };
    
    // Update messages state
    setMessages(prev => ({
        ...prev,
        [selectedConversationId]: [...(prev[selectedConversationId] || []), newMsg]
    }));
    
    // Update the last message in the conversation list
    setConversations(prev => prev.map(convo => 
        convo.id === selectedConversationId 
        ? {...convo, lastMessage: newMessage, lastMessageTimestamp: newMsg.timestamp} 
        : convo
    ));

    setNewMessage('');
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isToday(date)) return format(date, 'p');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Please Log In</h2>
        <p className="mt-2 text-muted-foreground">You need to be logged in to view your chats.</p>
        <Button asChild className="mt-4"><Link href="/student/login">Go to Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
        <h1 className="text-3xl font-bold font-headline mb-6">My Chats</h1>
        <Card className="h-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
            <div className="col-span-1 border-r flex flex-col">
                <CardHeader>
                    <CardTitle>Conversations</CardTitle>
                </CardHeader>
                <ScrollArea className="flex-1">
                  <div className="space-y-1 p-2">
                    {conversations.length > 0 ? (
                        conversations
                            .sort((a,b) => new Date(b.lastMessageTimestamp).getTime() - new Date(a.lastMessageTimestamp).getTime())
                            .map(convo => {
                                const otherParticipant = instructors.find(i => i.id === convo.participants.find(p => p !== currentUserId));
                                if (!otherParticipant) return null;

                                return (
                                    <div 
                                        key={convo.id} 
                                        className={cn(
                                            "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                                            selectedConversationId === convo.id ? 'bg-secondary' : 'hover:bg-secondary/50'
                                        )}
                                        onClick={() => handleSelectConversation(convo.id)}
                                    >
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src={otherParticipant.avatarUrl} data-ai-hint="person" />
                                            <AvatarFallback>{otherParticipant.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 truncate">
                                            <div className="flex justify-between items-center">
                                                <p className="font-semibold truncate">{otherParticipant.name}</p>
                                                <p className="text-xs text-muted-foreground">{formatTimestamp(convo.lastMessageTimestamp)}</p>
                                            </div>
                                            <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                                        </div>
                                    </div>
                                )
                            })
                    ) : (
                        <div className="p-4 text-center text-sm text-muted-foreground">No conversations yet.</div>
                    )}
                  </div>
                </ScrollArea>
            </div>
            <div className="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col h-full">
                {selectedConversation ? (
                    <>
                        <div className="p-4 border-b flex items-center gap-4">
                            {(() => {
                                const otherParticipant = instructors.find(i => i.id === selectedConversation.participants.find(p => p !== currentUserId));
                                return (
                                    <>
                                        <Avatar>
                                            <AvatarImage src={otherParticipant?.avatarUrl} data-ai-hint="person" />
                                            <AvatarFallback>{otherParticipant?.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="font-semibold">{otherParticipant?.name}</h3>
                                            <p className="text-xs text-muted-foreground">Active now</p>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                        <ScrollArea className="flex-1 p-4">
                            <div className="space-y-4">
                                {selectedMessages.map(msg => {
                                    const sender = msg.senderId === currentUserId ? null : instructors.find(i => i.id === msg.senderId);
                                    return (
                                        <div key={msg.id} className={cn(
                                            "flex items-end gap-2",
                                            msg.senderId === currentUserId ? 'justify-end' : 'justify-start'
                                        )}>
                                            {sender && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={sender.avatarUrl} data-ai-hint="person" />
                                                    <AvatarFallback>{sender.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className={cn(
                                                "max-w-xs lg:max-w-md p-3 rounded-lg",
                                                msg.senderId === currentUserId ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none'
                                            )}>
                                                <p className="text-sm">{msg.content}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                        <div className="p-4 border-t">
                            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                <Input 
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..." 
                                    autoComplete="off"
                                />
                                <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                                    <Send />
                                    <span className="sr-only">Send</span>
                                </Button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                            <MessageSquare className="mx-auto h-12 w-12" />
                            <p className="mt-2">Select a conversation to start chatting.</p>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    </div>
  );
}
