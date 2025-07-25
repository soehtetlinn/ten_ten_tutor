// src/lib/eventService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, Timestamp, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Event } from './types';

// Helper to convert Firestore doc to Event type
function docToEvent(doc: any): Event {
  const data = doc.data();
  // Convert Firestore Timestamp to ISO string if it's a Timestamp object
  const date = data.date instanceof Timestamp ? data.date.toDate().toISOString() : data.date;

  return {
    id: doc.id,
    ...data,
    date,
  } as Event;
}

export async function getAllEvents(): Promise<Event[]> {
  try {
    const eventsCol = collection(db, 'events');
    const eventSnapshot = await getDocs(eventsCol);
    const eventList = eventSnapshot.docs.map(docToEvent);
    return eventList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
}

export async function getEventById(id: string): Promise<Event | null> {
  try {
    const eventDocRef = doc(db, 'events', id);
    const eventSnap = await getDoc(eventDocRef);

    if (eventSnap.exists()) {
      return docToEvent(eventSnap);
    } else {
      console.warn(`Event with id ${id} not found.`);
      return null;
    }
  } catch (error) {
    console.error(`Error fetching event with id ${id}:`, error);
    return null;
  }
}

export async function createEvent(eventData: Omit<Event, 'id'>): Promise<string> {
  const docData = {
    ...eventData,
    date: Timestamp.fromDate(new Date(eventData.date)),
  };

  const eventsCol = collection(db, 'events');
  const docRef = await addDoc(eventsCol, docData);
  return docRef.id;
}

export async function updateEvent(id: string, eventData: Partial<Omit<Event, 'id'>>) {
    const eventDocRef = doc(db, 'events', id);
    
    // Convert date string back to Firestore Timestamp if it's being updated
    const updateData: any = { ...eventData };
    if (eventData.date) {
        updateData.date = Timestamp.fromDate(new Date(eventData.date));
    }
    
    await updateDoc(eventDocRef, updateData);
}

export async function deleteEvent(id: string): Promise<void> {
    const eventDocRef = doc(db, 'events', id);
    await deleteDoc(eventDocRef);
}
