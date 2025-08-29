
// src/components/event-card.tsx
import type { Event } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const categoryHint = event.category ? `${event.category.toLowerCase()} event` : 'event';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="p-0">
        <Link href={`/events/${event.id}`} className="block">
          <Image
            src={event.imageUrl}
            alt={event.title}
            width={600}
            height={400}
            className="w-full h-48 object-cover"
            data-ai-hint={categoryHint}
          />
        </Link>
        <div className="p-6">
            {event.category && (
              <Link href={`/events?category=${encodeURIComponent(event.category)}`}>
                  <Badge variant="secondary" className="mb-2 transition-colors hover:bg-primary/20">{event.category}</Badge>
              </Link>
            )}
            <CardTitle className="font-headline text-xl leading-tight">
                <Link href={`/events/${event.id}`}>{event.title}</Link>
            </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3 px-6">
        <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{format(new Date(event.date), 'MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2" />
            <span>{event.type === 'In-Person' ? event.location?.split(',')[0] : 'Virtual'}</span>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-6">
        <div className="font-bold text-lg text-primary">
          {event.cost === 'Free' ? 'Free' : `$${event.price}`}
        </div>
        <Button asChild variant="outline">
            <Link href={`/events/${event.id}`}>View Event</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
