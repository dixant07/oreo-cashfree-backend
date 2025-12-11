export interface Tier {
    id: 'GOLD' | 'DIAMOND';
    name: string;
    price: number;
    durationDays: number;
    entitlements: {
        matchesPerDay: number;
        genderFilter: boolean;
        locationFilter: boolean;
        videoQuality: 'HD' | '4K';
    };
}

export const TIERS: Record<string, Tier> = {
    GOLD: {
        id: 'GOLD',
        name: 'Gold Tier',
        price: 199,
        durationDays: 30,
        entitlements: {
            matchesPerDay: 200,
            genderFilter: true,
            locationFilter: false,
            videoQuality: 'HD'
        }
    },
    DIAMOND: {
        id: 'DIAMOND',
        name: 'Diamond Tier',
        price: 499,
        durationDays: 30,
        entitlements: {
            matchesPerDay: -1, // Unlimited
            genderFilter: true,
            locationFilter: true,
            videoQuality: '4K'
        }
    }
};

export const getTier = (tierId: string): Tier | undefined => {
    return TIERS[tierId];
};

export const getExpiryDate = (tierId: string): Date => {
    const tier = getTier(tierId);
    const now = new Date();
    const expiry = new Date(now);

    if (tier) {
        expiry.setDate(expiry.getDate() + tier.durationDays);
    } else {
        // Fallback for unknown tiers or legacy logic
        // Default to 30 days
        expiry.setDate(expiry.getDate() + 30);
    }

    return expiry;
};
