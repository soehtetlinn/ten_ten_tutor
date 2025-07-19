// src/lib/eventService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import type { Event } from './types';

// Helper to convert Firestore doc to Event type
function docToEvent(doc: any): Event {
  const data = doc.data();
  // Convert Firestore Timestamp to ISO string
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
    return eventList;
  } catch (error) {
    console.error("Error fetching events:", error);
    // In case of error, return an empty array to prevent app crash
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
