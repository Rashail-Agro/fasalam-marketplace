import axios from "axios";
import { Apis } from "../constants/apis";
import { LocalStorage } from "../helpers/local_storage";

export const getUserEnquiries = async () => {
    try {
        const response = await axios.get(Apis.getUserEnquiries + LocalStorage.getUser().id, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting user enquiries:", error);
        throw error;
    }
};

export const getUserResponses = async () => {
    try {
        const response = await axios.get(Apis.getUserResponses + LocalStorage.getUser().id, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting user responses:", error);
        throw error;
    }
};