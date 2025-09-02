import axios from "axios";
import { Apis } from "../constants/apis";
import { LocalStorage } from "../helpers/local_storage";

export const getAllCommoditiesMaster = async () => {
    try {
        const response = await axios.get(Apis.getAllCommoditiesMaster, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting commodities master:", error);
        throw error;
    }
};

export const getAllCommoditiesMandiRates = async () => {
    try {
        const response = await axios.get(Apis.getMandiRates + `?user_id=${LocalStorage.getUser()?.id || "2"}`, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting mandi rates:", error);
        throw error;
    }
};

export const getCommodityMandiRates = async (commodityName) => {
    try {
        const response = await axios.get(Apis.getMandiRates + `?commodity_name=${commodityName}`, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting mandi rates:", error);
        throw error;
    }
};
