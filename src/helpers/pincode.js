import { toast } from "react-toastify";
import axios from "axios";

export const callPincodeApi = async ({ value }) => {
    var returnResponse = {
        district: "",
        state: "",
        village: "",
    };
    try {
        const url = `https://api.postalpincode.in/pincode/${value}`;
        const response = await axios.get(url);

        if (response.status === 200) {
            const data = await response.data;
            const isDataAvailable = data[0]['Message'].includes('found:');
            if (isDataAvailable) {
                const firstData = data[0].PostOffice[0];
                const districtResp = firstData['District'];
                const stateResp = firstData['State'];
                const villageResp = firstData['Block'];
                returnResponse = {
                    district: districtResp,
                    state: stateResp,
                    village: villageResp,
                }
                return returnResponse;
            } else {
                toast.error("Unable to get pincode data");
                return returnResponse;
            }
        }
        else {
            return returnResponse;
        }
    } catch (error) {
        toast.error(error);
    }
};
