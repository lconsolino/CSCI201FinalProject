import axios from "axios";
const BASE_URL = "/api/userInfo";

const GetUser = async (id: number) => {
    const res = await axios.get(BASE_URL, { params: { userId: id } });
    return res.data;
}

export default { GetUser };