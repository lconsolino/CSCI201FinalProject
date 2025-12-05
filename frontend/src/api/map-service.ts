import axios from "axios";
const BASE_URL = "/api/map_locations";

const GetAllLocations = async () => {
    const response = await axios.get(BASE_URL);
    // Backend returns { Locations: [...], success: "true" }
    return response.data.Locations || [];
}

export default GetAllLocations;