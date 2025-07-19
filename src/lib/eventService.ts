// src/lib/eventService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import type { Event } from './types';
import { events as mockEvents } from './mock-data'; // Import mock data

// --- MOCK DATA IMPLEMENTATION ---
// To switch back to Firestore, comment out or remove these mock functions
// and uncomment the Firestore functions below.

export async function getAllEvents(): Promise<Event[]> {
  console.log("Using mock data for events.");
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return Promise.resolve(mockEvents);
}

export async function getEventById(id: string): Promise<Event | null> {
  console.log(`Using mock data to find event with ID: ${id}`);
  await new Promise(resolve => setTimeout(resolve, 200));
  const event = mockEvents.find(e => e.id === id) || null;
  return Promise.resolve(event);
}


// --- FIRESTORE IMPLEMENTATION ---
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

/*
// Uncomment this block to use Firestore instead of mock data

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
*/
