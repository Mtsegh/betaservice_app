export interface GeoState {
    id: number;
    name: string;
    code: string;
}

export interface GeoLGA {
    id: number;
    name: string;
    code: string;
    state: number;
}

export interface GeoTown {
    id: number;
    name: string;
    code: string;
    lga: number;
}
