import { useMemo, useState } from "react";
import { Box, Stack, Text, Group, Paper, Button, TextInput, Select, ActionIcon, Rating } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import "../index.css";

const colors = {
    cardinal: "#990000",
    charcoal: "#2E2E2E",
};

const CTA_HEIGHT = 80;

interface ReviewItem {
    id: number
    author: string
    ago: string
    comment: string
}

interface LocationDetail {
    id: number
    name: string
    address: string
    description: string
    rating: number
    numReviews: number
    heroImage?: string
    latitude: number
    longitude: number
    essentials: {
        wifi: boolean
        restrooms: boolean
        outlets: boolean
    }
    transportation: {
        metro: boolean
        bikeRacks: boolean
        parking: boolean
    }
    other: {
        seating: string
        noise: string
    }
    reviews: ReviewItem[]
}

const heroFromCoords = (_lat: number, _lng: number) => `white-placeholder`;

const sampleLocations: Record<number, LocationDetail> = {
    1: {
        id: 1,
        name: "Doheny Library",
        address: "3550 Trousdale Parkway, Los Angeles, CA 90089",
        description: "It looks very pretty :) TRUE ",
        rating: 4.5,
        numReviews: 4,
        latitude: 34.0202,
        longitude: -118.2837,
        essentials: { wifi: true, restrooms: true, outlets: true },
        transportation: { metro: true, bikeRacks: true, parking: true },
        other: { seating: "Some", noise: "Quiet" },
        reviews: [
            { id: 1, author: "John Doe", ago: "recently", comment: "It looks very pretty :) TRUE " }
        ]
    },
    2: {
        id: 2,
        name: "Leavey Library",
        address: "651 W 35th St, Los Angeles, CA 90089",
        description: "It's open 24/7 yay!",
        rating: 3.0,
        numReviews: 4,
        latitude: 34.0219,
        longitude: -118.2829,
        essentials: { wifi: true, restrooms: true, outlets: true },
        transportation: { metro: true, bikeRacks: true, parking: true },
        other: { seating: "Plentiful", noise: "Moderate" },
        reviews: [
            { id: 2, author: "John Doe", ago: "recently", comment: "It's open 24/7 yay!" }
        ]
    },
    3: {
        id: 3,
        name: "Annenberg",
        address: "651 W 35th St, Los Angeles, CA 90089dk",
        description: "good sandwiches and coffee",
        rating: 5.0,
        numReviews: 4,
        latitude: 34.0220,
        longitude: -118.2866,
        essentials: { wifi: true, restrooms: true, outlets: true },
        transportation: { metro: true, bikeRacks: true, parking: true },
        other: { seating: "Some", noise: "Quiet" },
        reviews: [
            { id: 3, author: "John Doe", ago: "recently", comment: "good sandwiches and coffee" }
        ]
    }
};

const pillStyle = {
    background: colors.cardinal,
    color: "white",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.45rem",
    padding: "0.9rem 1.55rem",
    minWidth: "220px",
    borderRadius: "14px",
    fontSize: "1rem",
    fontWeight: 700,
    letterSpacing: "0.35px",
    whiteSpace: "nowrap",
    lineHeight: 1.2
} as const;

const AmenityBadge: React.FC<{ label: string, withCheck?: boolean }> = ({ label, withCheck = false }) => (
    <Box style={pillStyle}>
        <Text fw="bold" size="sm" style={{ letterSpacing: "0.35px" }}>{label}</Text>
        {withCheck && <Text size="sm">✅</Text>}
    </Box>
);

const LabelBadge: React.FC<{ label: string, value: string }> = ({ label, value }) => (
    <Box style={pillStyle}>
        <Text fw="bold" size="sm">{label}:</Text>
        <Text size="sm" fw="bold" c="white">{value}</Text>
    </Box>
);

const ArrowIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 5 5 12 12 19" />
    </svg>
);

const HeartIcon = ({ filled }: { filled: boolean }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "white" : "none"} stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.8 4.6c-1.9-1.7-4.8-1.5-6.6.4L12 7.3l-2.2-2.3c-1.8-1.9-4.7-2.1-6.6-.4-2.1 1.9-2.1 5.1 0 7.1L12 21l8.8-9.3c2-2 2-5.2 0-7.1z" />
    </svg>
);

const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.cardinal} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.65" y1="16.65" x2="21" y2="21" />
    </svg>
);

const FilterIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="8" x2="19" y2="8" />
        <line x1="7" y1="12" x2="17" y2="12" />
        <line x1="9" y1="16" x2="15" y2="16" />
    </svg>
);

const CaretDown = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="7 10 12 15 17 10" />
    </svg>
);

// star helper left here for parity with Map, but not used after reverting to Mantine Rating.
const ratingToStars = (rating: number) =>
    "★".repeat(Math.trunc(Math.floor(rating * 2) / 2)) +
    "⭑".repeat(Math.floor(rating * 2) % 2) +
    "☆".repeat(5 - (Math.trunc(Math.floor(rating * 2) / 2) + (Math.floor(rating * 2) % 2)));

const LocationDetailPage = () => {
    const locationId = useMemo(() => {
        const params = new URLSearchParams(window.location.search);
        const id = Number(params.get("id"));
        return Number.isNaN(id) ? 1 : id;
    }, []);

    const detail = sampleLocations[locationId] ?? sampleLocations[1];
    const [isFavorite, setIsFavorite] = useState(false);
    const heroUrl = detail.heroImage ?? heroFromCoords(detail.latitude, detail.longitude);
    const navigate = useNavigate();

    return (
        <Box bg="white">
            <Box pos="relative" h="320px" style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.15)), url(${heroUrl})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                <Group justify="space-between" p="lg">
                    <ActionIcon
                        variant="filled"
                        radius="xl"
                        size="lg"
                        aria-label="Back"
                        bg={colors.cardinal}
                    >
                        <ArrowIcon />
                    </ActionIcon>
                    <ActionIcon
                        variant="filled"
                        radius="xl"
                        size="lg"
                        aria-label="Favorite"
                        bg={colors.cardinal}
                        onClick={() => setIsFavorite((prev) => !prev)}
                    >
                        <HeartIcon filled={isFavorite} />
                    </ActionIcon>
                </Group>
            </Box>

            <Paper
            shadow="md"
            radius={0}
            p="xl"
            mt="-80px"
            mx={0}
            mb="xl"
            withBorder
            style={{ background: "white", position: "relative", paddingBottom: `${CTA_HEIGHT + 48}px`, borderRadius: "18px 18px 0 0" }}
        >
                <Stack gap="md">
                    <Stack gap="xs" style={{ marginBottom: "0.25rem" }}>
                        <Text fw="bold" size="32px" c={colors.charcoal}>{detail.name}</Text>
                        <Group gap="sm" align="center">
                            <Rating value={detail.rating} readOnly fractions={2} color={colors.cardinal} size="lg" />
                            <Text size="sm" c="gray">{detail.rating.toFixed(1)} · {detail.numReviews} reviews</Text>
                        </Group>
                        <Text size="sm" c={colors.charcoal}>{detail.address}</Text>
                    </Stack>

                    <Stack gap="md">
                        <Stack gap="xs">
                            <Text fw="bold" size="lg">Essentials</Text>
                            <Group gap="sm">
                                <AmenityBadge label="WIFI" withCheck={detail.essentials.wifi} />
                                <AmenityBadge label="RESTROOMS" withCheck={detail.essentials.restrooms} />
                                <AmenityBadge label="OUTLETS" withCheck={detail.essentials.outlets} />
                            </Group>
                        </Stack>

                        <Stack gap="xs">
                            <Text fw="bold" size="lg">Transportation</Text>
                            <Group gap="sm">
                                <AmenityBadge label="NEAR METRO?" withCheck={detail.transportation.metro} />
                                <AmenityBadge label="NEAR BIKE RACKS?" withCheck={detail.transportation.bikeRacks} />
                                <AmenityBadge label="NEAR PARKING?" withCheck={detail.transportation.parking} />
                            </Group>
                        </Stack>

                        <Stack gap="xs">
                            <Text fw="bold" size="lg">Other</Text>
                            <Group gap="sm">
                                <LabelBadge label="SEATING AVAILABILITY" value={detail.other.seating} />
                                <LabelBadge label="NOISE" value={detail.other.noise} />
                            </Group>
                        </Stack>
                        <Stack gap="md">
                            <Stack gap="xs">
                                <TextInput
                                    placeholder="Search in comments"
                                    leftSection={<SearchIcon />}
                                />
                                <Select
                                    placeholder="Filter"
                                    style={{ width: "160px" }}
                                    leftSection={<FilterIcon />}
                                    rightSection={<CaretDown />}
                                    rightSectionPointerEvents="none"
                                    data={[
                                        { label: "Most recent", value: "recent" },
                                        { label: "Highest rated", value: "high" },
                                        { label: "Lowest rated", value: "low" }
                                    ]}
                                />
                            </Stack>
                            <Stack gap="md" style={{ paddingBottom: "1.5rem" }}>
                                {
                                    detail.reviews.map((review) => (
                                        <Box key={review.id} style={{ padding: "0.5rem 0", borderBottom: "1px solid #e6e6e6" }}>
                                            <Stack gap="xs">
                                                <Group justify="space-between">
                                                    <Text fw="bold">{review.author}</Text>
                                                    <Text size="sm" c="dimmed">{review.ago}</Text>
                                                </Group>
                                                <Text size="sm" c="dimmed">{review.comment}</Text>
                                            </Stack>
                                        </Box>
                                    ))
                                }
                            </Stack>
                        </Stack>
                    </Stack>
                </Stack>
            </Paper>
            <Box
                style={{
                    position: "fixed",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: "12px 16px",
                    background: "transparent",
                    backdropFilter: "none",
                    borderTop: "none",
                    zIndex: 20,
                    pointerEvents: "none"
                }}
            >
                <Group justify="center" style={{ pointerEvents: "auto" }}>
                    <Button
                        size="md"
                        radius="xl"
                        bg={colors.cardinal}
                        c="white"
                        tt="uppercase"
                        onClick={() => navigate({ to: "/review/new", search: { id: locationId } })}
                    >
                        Create Review
                    </Button>
                </Group>
            </Box>
        </Box>
    );
};

export default LocationDetailPage;
