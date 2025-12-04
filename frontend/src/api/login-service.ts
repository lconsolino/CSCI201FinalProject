import axios from "axios";
const BASE_URL = "/api/users";

const GetUser = async (id: number) => {
    const res = await axios.get(`${BASE_URL}/${id}`);
    return res.data;
}

export default { GetUser };