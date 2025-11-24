export type EventRecord = {
    id: string;
    title: string;
    description: string;
    ride_date: string;
    meetup_location: string;
    min_level: number;
    capacity: number;
    waitlist_limit: number;
    created_by: string | null;
    created_at: string;
    updated_at: string;
};
export type EventDto = {
    id: string;
    title: string;
    description: string;
    rideDate: string;
    meetupLocation: string;
    minLevel: number;
    capacity: number;
    waitlistLimit: number;
    createdBy: string | null;
    createdAt: string;
    updatedAt: string;
};
export type RegistrationStatus = "confirmed" | "waitlisted";
type CreateEventInput = {
    title: string;
    description: string;
    rideDate: string;
    meetupLocation: string;
    minLevel: number;
    capacity: number;
    waitlistLimit?: number | undefined;
};
type JoinEventResult = {
    status: RegistrationStatus;
    waitlistPosition?: number;
};
export declare const toEventDto: (event: EventRecord) => EventDto;
export declare const listEventsForLevel: (level: number) => Promise<EventRecord[]>;
export declare const getEventById: (eventId: string) => Promise<EventRecord | null>;
export declare const createEvent: (input: CreateEventInput, creatorId: string) => Promise<EventRecord>;
export declare const joinEvent: (eventId: string, userId: string) => Promise<JoinEventResult>;
export declare const promoteFromWaitlist: (eventId: string) => Promise<void>;
export declare const listEventParticipants: (eventId: string) => Promise<{
    confirmed: string[];
    waitlisted: {
        userId: string;
        position: number;
    }[];
}>;
export {};
//# sourceMappingURL=eventService.d.ts.map