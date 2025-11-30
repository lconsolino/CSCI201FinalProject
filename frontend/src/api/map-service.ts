import axios from "axios";
const BASE_URL = "api/locations";

const GetAllLocations = async () => {
    const response = await axios.get(BASE_URL);
    return response.data;
}

export default GetAllLocations;