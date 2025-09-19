// src/lib/eventService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import type { Event } from './types';

// Helper to convert Firestore doc to Event type
function docToEvent(doc: any): Event {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    date: (data.date as Timestamp).toDate().toISOString(), // Convert Timestamp to ISO string
  } as Event;
}

export async function getAllEvents(): Promise<Event[]> {
  const eventsCol = collection(db, 'events');
  const eventSnapshot = await getDocs(eventsCol);
  const eventList = eventSnapshot.docs.map(docToEvent);
  return eventList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getEventById(id: string): Promise<Event | null> {
  const eventDocRef = doc(db, 'events', id);
  const eventSnap = await getDoc(eventDocRef);

  if (eventSnap.exists()) {
    return docToEvent(eventSnap);
  } else {
    return null;
  }
}

// The type for eventData matches the fields in the form
export async function createEvent(eventData: Omit<Event, 'id'>) {
    const docData = {
        ...eventData,
        date: Timestamp.fromDate(new Date(eventData.date)), // Convert ISO string back to Timestamp for Firestore
    };
    
    const eventsCol = collection(db, 'events');
    const docRef = await addDoc(eventsCol, docData);

    return docRef.id;
}

export async function updateEvent(eventId: string, eventData: Partial<Omit<Event, 'id'>>) {
    const eventDocRef = doc(db, 'events', eventId);
    
    const updateData: any = { ...eventData };
    
    // If the date is a string, convert it to a Timestamp
    if (updateData.date && typeof updateData.date === 'string') {
        updateData.date = Timestamp.fromDate(new Date(updateData.date));
    }

    await updateDoc(eventDocRef, updateData);
}

export async function deleteEventAsAdmin(id: string): Promise<{success: boolean, error?: string}> {
  try {
      const eventDocRef = doc(db, 'events', id);
      await deleteDoc(eventDocRef);
      return { success: true };
  } catch (error: any) {
      console.error("Error deleting event:", error);
      return { success: false, error: error.message || "An unexpected error occurred." };
  }
}
