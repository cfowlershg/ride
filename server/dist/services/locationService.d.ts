export type LocationInput = {
    eventId: string;
    userId: string;
    latitude: number;
    longitude: number;
    heading?: number | null;
    speed?: number | null;
};
export type LocationRecord = {
    userId: string;
    latitude: number;
    longitude: number;
    heading: number | null;
    speed: number | null;
    recordedAt: string;
};
export declare const recordLocationUpdate: (input: LocationInput) => Promise<void>;
export declare const getLatestLocationsForEvent: (eventId: string) => Promise<LocationRecord[]>;
//# sourceMappingURL=locationService.d.ts.map