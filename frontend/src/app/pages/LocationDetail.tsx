import { useEffect, useMemo, useState } from "react";
import { Box, Stack, Text, Group, Paper, Button, TextInput, Select, ActionIcon, Rating } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import axios from "axios";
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
    rating: number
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

const LocationDetailPage = () => {
    const locationId = useMemo(() => {
        const params = new URLSearchParams(window.location.search);
        const id = Number(params.get("id"));
        return Number.isNaN(id) ? 1 : id;
    }, []);

    const [detail, setDetail] = useState<LocationDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterBy, setFilterBy] = useState<string | null>(null);

    useEffect(() => {
        const fetchLocation = async () => {
            try {
                // Fetch all locations and filter for the one we need
                const locationsRes = await axios.get("/api/map_locations");
                const allLocations = locationsRes.data.Locations || [];
                const loc = allLocations.find((l: any) => l.LocationId === locationId);
                
                if (!loc) {
                    setError("Location not found");
                    return;
                }

                // Fetch reviews for this location
                let reviews: ReviewItem[] = [];
                try {
                    const reviewsRes = await axios.get("/api/view_reviews", { params: { location_id: locationId } });
                    const reviewsData = Array.isArray(reviewsRes.data) ? reviewsRes.data : (reviewsRes.data.Reviews || []);
                    reviews = reviewsData.map((r: any, index: number) => ({
                        id: r.review_id || index,
                        author: r.username || `User ${r.user_id}`,
                        ago: r.created_at ? new Date(r.created_at).toLocaleDateString() : "recently",
                        comment: r.comment || "No comment provided.",
                        rating: r.rating || 0
                    }));
                } catch (err) {
                    console.error("Failed to load reviews", err);
                }

                const normalized: LocationDetail = {
                    id: loc.LocationId,
                    name: loc.Name,
                    address: loc.Description || "USC Campus",  // Using description as address since no address field exists
                    description: loc.Description || "",
                    rating: loc.Rating ?? 0,
                    numReviews: loc.NumReviews ?? 0,
                    latitude: loc.Latitude,
                    longitude: loc.Longitude,
                    essentials: {
                        wifi: (loc.Wifi ?? 0) > 0.5,
                        restrooms: (loc.Restrooms ?? 0) > 0.5,
                        outlets: (loc.Outlets ?? 0) > 0.5
                    },
                    transportation: {
                        metro: (loc.Metro ?? 0) > 0.5,
                        bikeRacks: (loc.Bikes ?? 0) > 0.5,
                        parking: (loc.Parking ?? 0) > 0.5
                    },
                    other: {
                        seating: loc.Seating < 0.5 ? "Limited" : loc.Seating < 1.5 ? "Some" : "Plenty",
                        noise: loc.Noise < 0.5 ? "Quiet" : loc.Noise < 1.5 ? "Moderate" : "Loud"
                    },
                    reviews: reviews
                };
                setDetail(normalized);
            } catch (err) {
                setError("Failed to load location");
            } finally {
                setLoading(false);
            }
        };
        fetchLocation();
    }, [locationId]);

    const heroUrl = detail?.heroImage ?? (detail ? heroFromCoords(detail.latitude, detail.longitude) : "");
    const navigate = useNavigate();

    // Filter and sort reviews
    const filteredReviews = useMemo(() => {
        if (!detail) return [];
        
        let result = [...detail.reviews];
        
        // Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(r => 
                r.comment.toLowerCase().includes(query) || 
                r.author.toLowerCase().includes(query)
            );
        }
        
        // Apply sorting
        if (filterBy === "recent") {
            // Already sorted by created_at DESC from backend
        } else if (filterBy === "oldest") {
            result.reverse();
        }
        
        return result;
    }, [detail, searchQuery, filterBy]);

    return (
        <Box bg="white">
            <Box pos="relative" h="320px" style={{ backgroundImage: heroUrl ? `linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0.15)), url(${heroUrl})` : undefined, backgroundSize: "cover", backgroundPosition: "center", backgroundColor: "white" }}>
                <Group justify="space-between" p="lg">
                    <ActionIcon
                        variant="filled"
                        radius="xl"
                        size="lg"
                        aria-label="Back"
                        bg={colors.cardinal}
                        onClick={() => navigate({ to: "/map" })}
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
                {loading && <Text c="dimmed">Loading...</Text>}
                {error && !loading && <Text c="red">{error}</Text>}
                {!loading && !error && detail && (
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
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.currentTarget.value)}
                                />
                                <Select
                                    placeholder="Filter"
                                    style={{ width: "160px" }}
                                    leftSection={<FilterIcon />}
                                    rightSection={<CaretDown />}
                                    rightSectionPointerEvents="none"
                                    value={filterBy}
                                    onChange={setFilterBy}
                                    data={[
                                        { label: "Most recent", value: "recent" },
                                        { label: "Oldest", value: "oldest" }
                                    ]}
                                />
                            </Stack>
                            <Stack gap="md" style={{ paddingBottom: "1.5rem" }}>
                                {
                                    filteredReviews.map((review) => (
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
                )}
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
