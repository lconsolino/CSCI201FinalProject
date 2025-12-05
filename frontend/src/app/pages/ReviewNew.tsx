import { useState, useMemo, useEffect } from 'react';
import { Button, Switch, Slider, Box, Title, Text, Group, Stack, Paper, Avatar, ActionIcon, Rating, Textarea } from '@mantine/core';
import { useNavigate } from '@tanstack/react-router';
import axios from 'axios';
import './ReviewNew.css';

interface ReviewFormData {
  wifi:boolean;
  restrooms: boolean;
  outlets:boolean;
  nearMetro: boolean;
  nearParking: boolean;
  nearBikeRacks: boolean;
  noiseLevel:number;
  seatingAvailability: number;
  rating: number;
  comment: string;
}

const colors = {
  cardinal: "#990000",
  charcoal: "#2E2E2E",
};

const CloseIcon=()=> (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ReviewNew = () => {
  const navigate = useNavigate();
  
  const locationId = useMemo(() => { //loc from loc id
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));
    return Number.isNaN(id) ? 1 : id;
  }, []);

  const [locationName, setLocationName] = useState("Loading...");
  const userId = useMemo(() => {
    const storedUserId = localStorage.getItem("user_id");
    return storedUserId ? parseInt(storedUserId, 10) : 1;
  }, []);
  const [userName, setUserName] = useState("Loading...");
  const [reviewCount, setReviewCount] = useState(0);
  
  useEffect(() => {
    const fetchLocationName = async () => {
      try {
        const response = await axios.get('/api/map_locations');
        const locations = response.data.Locations || [];
        const location = locations.find((loc: any) => loc.LocationId === locationId);
        setLocationName(location?.Name || "Unknown Location");
      } catch (error) {
        console.error("Failed to fetch location name", error);
        setLocationName("Unknown Location");
      }
    };

    const fetchUserInfo = async () => {
      try {
        const response = await axios.get('/api/userInfo', {
          params: { userId }
        });
        if (response.data.success === "true") {
          setUserName(response.data.username || "User");
          setReviewCount(response.data.reviewsCreated || 0);
        }
      } catch (error) {
        console.error("Failed to fetch user info", error);
        setUserName("User");
        setReviewCount(0);
      }
    };

    fetchLocationName();
    fetchUserInfo();
  }, [locationId, userId]);

  const[formData, setFormData]=useState<ReviewFormData>({
    wifi: true,
    restrooms: true,
    outlets: true,
    nearMetro: true,
    nearParking: true,
    nearBikeRacks: true,
    noiseLevel: 1,
    seatingAvailability: 1,
    rating: 0,
    comment: '',
  });

  const handleSubmit=async()=>{
    const errors: string[] = [];
    if (formData.rating === 0) {
      errors.push('Please select a rating (1-5 stars)');
    }
    // t least one should be selected for the essentials category
    const essentialsCount = [formData.wifi, formData.restrooms, formData.outlets].filter(Boolean).length;
    if (essentialsCount === 0) {
      errors.push('Please select at least one essential feature');
    }
    const transportationCount = [formData.nearMetro, formData.nearParking, formData.nearBikeRacks].filter(Boolean).length;
    if (transportationCount === 0) {
      errors.push('Please select at least one transportation option');
    }
    if (errors.length > 0) {
      alert('Please complete the required fields:\n\n' + errors.join('\n'));
      return;
    }

    const reviewData = {
      location_id: locationId.toString(),
      user_id: userId.toString(), 
      noise_level: formData.noiseLevel.toString(), // int: 0, 1, or 2
      seating_availability: formData.seatingAvailability.toString(), //int: 0, 1, or 2
      has_wifi: formData.wifi ? "1":"0", //bool
      has_restrooms: formData.restrooms? "1":"0", // bool
      has_outlets: formData.outlets? "1":"0", //bool
      near_metro: formData.nearMetro? "1":"0", //bool
      has_parking: formData.nearParking? "1":"0", //bool
      has_bike_racks: formData.nearBikeRacks? "1":"0", //bool
      rev_rating: formData.rating.toString(), // int: 1-5
      comment: formData.comment || "" 
    };

    // console.log('Submitting review data:', reviewData);
    
    try {
      const response = await axios.post('/api/add_review_2', reviewData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Review submitted successfully:', response.data);
      
      if (response.data.success) {
        alert('Review submitted successfully!');
        navigate({ to: '/locations', search: { id: locationId } });
      } else {
        alert('Failed to submit review. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          alert(`Failed to submit review: Server returned ${error.response.status}`);
        } else if (error.request) {
          alert('Failed to submit review: No response from server. Please check if Tomcat is running on port 8080.');
        } else {
          alert(`Failed to submit review: ${error.message}`);
        }
      } else {
        alert('Failed to submit review. Please try again.');
      }
    }
  };

  // for the seating and noisy levels (both only has 3 slots selections on the slider)
  const sliderMarks = [
    { value: 0, label: '' },
    { value: 1, label: '' },
    { value: 2, label: '' },
  ];

  return (
    <Box bg="white" style={{ minHeight: '100vh' }}>
      <Paper className="review-paper" radius={0} shadow="sm">
        {/* header with CLOSE Button */}
        <Group className="review-header" justify="space-between">
          <Group gap="md">
            <Avatar size="lg" radius="xl" color="dark">
              {userName.substring(0, 2).toUpperCase()}
            </Avatar>
            <div>
              <Text size="lg" fw={600}>{userName}</Text>
              <Text size="sm" c="dimmed">{reviewCount} Study Spots Rated!</Text>
            </div>
          </Group>
          <ActionIcon
            variant="filled"
            radius="xl"
            size="lg"
            aria-label="Close"
            bg={colors.cardinal}
            onClick={() => navigate({ to: '/locations', search: { id: locationId } })}
          >
            <CloseIcon />
          </ActionIcon>
        </Group>

        {/* Content */}
        <Stack className="review-content" gap="xl">
          <Title order={2} className="review-title" c={colors.charcoal}>
            Submit a Review for <span className="location-name" style={{ color: colors.cardinal }}>{locationName}</span>
          </Title>
          
          <Text size="sm" c="dimmed" style={{ marginTop: '-12px' }}>
            Fields marked with <Text component="span" c={colors.cardinal} fw={600}>*</Text> are required
          </Text>

          {/* Essentials Section */}
          <div>
            <Group gap="xs">
              <Text size="lg" fw={700} mb="md" c={colors.charcoal}>Essentials</Text>
              <Text size="sm" c={colors.cardinal} fw={600}>*</Text>
            </Group>
            <Stack gap="sm">
              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>WIFI</Text>
                  <Switch
                    size="lg"
                    checked={formData.wifi}
                    onChange={(e) => setFormData({ ...formData, wifi: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>

              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>RESTROOMS</Text>
                  <Switch
                    size="lg"
                    checked={formData.restrooms}
                    onChange={(e) => setFormData({ ...formData, restrooms: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>

              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>OUTLETS</Text>
                  <Switch
                    size="lg"
                    checked={formData.outlets}
                    onChange={(e) => setFormData({ ...formData, outlets: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>
            </Stack>
          </div>

          {/* Transportation Section */}
          <div>
            <Group gap="xs">
              <Text size="lg" fw={700} mb="md" c={colors.charcoal}>Transportation</Text>
              <Text size="sm" c={colors.cardinal} fw={600}>*</Text>
            </Group>
            <Stack gap="sm">
              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>NEAR METRO?</Text>
                  <Switch
                    size="lg"
                    checked={formData.nearMetro}
                    onChange={(e) => setFormData({ ...formData, nearMetro: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>

              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>NEAR PARKING?</Text>
                  <Switch
                    size="lg"
                    checked={formData.nearParking}
                    onChange={(e) => setFormData({ ...formData, nearParking: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>

              <Paper className="toggle-item" p="md" radius="md">
                <Group justify="space-between">
                  <Text className="toggle-label" fw={600}>NEAR BIKE RACKS?</Text>
                  <Switch
                    size="lg"
                    checked={formData.nearBikeRacks}
                    onChange={(e) => setFormData({ ...formData, nearBikeRacks: e.currentTarget.checked })}
                  />
                </Group>
              </Paper>
            </Stack>
          </div>

          {/* Other Section */}
          <div>
            <Text size="lg" fw={700} mb="md" c={colors.charcoal}>Other</Text>
            <Stack gap="sm">
              <Paper className="slider-item" p="lg" radius="md">
                <Text className="slider-label" fw={600} mb="md">NOISE LEVEL</Text>
                <Group gap="md" align="center">
                  <Text size="xl">🔇</Text>
                  <Box style={{ flex: 1 }}>
                    <Slider
                      value={formData.noiseLevel}
                      onChange={(value) => setFormData({ ...formData, noiseLevel: value })}
                      min={0}
                      max={2}
                      step={1}
                      marks={sliderMarks}
                      styles={{
                        track: { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
                        bar: { backgroundColor: 'white' },
                        thumb: { backgroundColor: 'white', borderWidth: 0 },
                      }}
                    />
                  </Box>
                  <Text size="xl">🔊</Text>
                </Group>
                <Group justify="space-between" mt="xs" px="xs">
                  <Text size="sm" c="white">Quiet</Text>
                  <Text size="sm" c="white">Noisy</Text>
                </Group>
              </Paper>

              <Paper className="slider-item" p="lg" radius="md">
                <Text className="slider-label" fw={600} mb="md">SEATING AVAILABILITY</Text>
                <Group gap="md" align="center">
                  <Text size="xl">🪑</Text>
                  <Box style={{ flex: 1 }}>
                    <Slider
                      value={formData.seatingAvailability}
                      onChange={(value) => setFormData({ ...formData, seatingAvailability: value })}
                      min={0}
                      max={2}
                      step={1}
                      marks={sliderMarks}
                      styles={{
                        track: { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
                        bar: { backgroundColor: 'white' },
                        thumb: { backgroundColor: 'white', borderWidth: 0 },
                      }}
                    />
                  </Box>
                  <Group gap={4}>
                    <Text size="xl">🪑</Text>
                    <Text size="xl">🪑</Text>
                    <Text size="xl">🪑</Text>
                  </Group>
                </Group>
                <Group justify="space-between" mt="xs" px="xs">
                  <Text size="sm" c="white">Little</Text>
                  <Text size="sm" c="white">Lots</Text>
                </Group>
              </Paper>
            </Stack>
          </div>

          {/* Rating Section */}
          <div>
            <Group gap="xs">
              <Text size="lg" fw={700} mb="md" c={colors.charcoal}>Overall Rating</Text>
              <Text size="sm" c={colors.cardinal} fw={600}>*</Text>
            </Group>
            <Paper className="rating-item" p="lg" radius="md">
              <Stack align="center" gap="md">
                <Text className="rating-label" fw={600}>Rate your experience</Text>
                <Rating
                  value={formData.rating}
                  onChange={(value) => setFormData({ ...formData, rating: value })}
                  size="xl"
                  color={colors.cardinal}
                />
                <Text size="sm" c="white">
                  {formData.rating === 0 && 'Tap to rate'}
                  {formData.rating === 1 && '⭐ Poor'}
                  {formData.rating === 2 && '⭐⭐ Fair'}
                  {formData.rating === 3 && '⭐⭐⭐ Good'}
                  {formData.rating === 4 && '⭐⭐⭐⭐ Very Good'}
                  {formData.rating === 5 && '⭐⭐⭐⭐⭐ Excellent'}
                </Text>
              </Stack>
            </Paper>
          </div>

          {/* Comment Section */}
          <div>
            <Group gap="xs">
              <Text size="lg" fw={700} mb="md" c={colors.charcoal}>Your Review</Text>
              <Text size="sm" c="dimmed" fw={400}>(optional)</Text>
            </Group>
            <Textarea
              className="comment-textarea"
              placeholder="Share your experience at this location... (optional)"
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.currentTarget.value })}
              minRows={4}
              maxRows={8}
              autosize
              styles={{
                input: {
                  borderRadius: '14px',
                  border: `2px solid ${colors.cardinal}`,
                  fontSize: '1rem',
                  padding: '1rem 1.25rem',
                  '&:focus': {
                    borderColor: colors.cardinal,
                  },
                },
              }}
            />
            <Text size="xs" c="dimmed" mt="xs">
              {formData.comment.length} characters
            </Text>
          </div>

          <Button
            className="submit-btn"
            size="lg"
            radius="xl"
            bg={colors.cardinal}
            c="white"
            tt="uppercase"
            onClick={handleSubmit}
          >
            Submit Review
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default ReviewNew;