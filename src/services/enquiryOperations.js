import axios from "axios";
import { Apis } from "../constants/apis";
import { LocalStorage } from "../helpers/local_storage";

export const getEnquiriesByCommodity = async (commodityId) => {
    try {
        const response = await axios.get(Apis.commodityEnquiriesListApi + commodityId, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error getting enquiries by commodity:", error);
        throw error;
    }
};

export const generateNewEnquiry = async (data) => {
    try {
        const response = await axios.post(Apis.enquiriesCRUDApi, data, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error generating new enquiry:", error);
        throw error;
    }
};

export const patchEnquiry = async (id, data) => {
    try {
        const response = await axios.patch(Apis.enquiriesCRUDApi + id + "/", data, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error patching enquiry:", error);
        throw error;
    }
};

export const generateNewFullfillment = async (data) => {
    try {
        const response = await axios.post(Apis.enquiryResponsesApi, data, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error generating new fullfillment:", error);
        throw error;
    }
};

export const patchFullfillment = async (id, data) => {
    try {
        const response = await axios.patch(Apis.enquiryResponsesApi + id + "/", data, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${LocalStorage.getToken()}`,
            },
        });
        return response;
    } catch (error) {
        console.error("Error patching fullfillment:", error);
        throw error;
    }
};
