import axios from "axios";

const getLocationById = async (locationId: number) => {
    const response = await axios.get("/api/map_locations");
    const allLocations = response.data.Locations || [];
    return allLocations.find((l: any) => l.LocationId === locationId);
}

const getLocationReviews = async (locationId: number) => {
    const response = await axios.get("/api/view_reviews", { 
        params: { location_id: locationId } 
    });
    return Array.isArray(response.data) ? response.data : (response.data.Reviews || []);
}

export default { getLocationById, getLocationReviews };
