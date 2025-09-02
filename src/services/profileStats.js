import axios from "axios";
import { Apis } from "../constants/apis";
import { LocalStorage } from "../helpers/local_storage";

export const getProfileStats = async () => {
    try {
        const response = await axios.get(Apis.getProfileStats + LocalStorage.getUser().id, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting profile stats:", error);
        throw error;
    }
};
