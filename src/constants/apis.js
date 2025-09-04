export const API_BASE_URL = "https://preprod.dashboard.rashailagro.in";
export const PROD_API_BASE_URL = "https://prod.rashailagro.in";
export const Apis = {
    loginApi: `${API_BASE_URL}/app/login/`,
    verifyApi: `${API_BASE_URL}/app/verify/`,
    enquiriesCRUDApi: `${API_BASE_URL}/marketplace/enquiries/`,
    commodityEnquiriesListApi: `${API_BASE_URL}/marketplace/enquiries-list?commodity_id=`,
    enquiryResponsesApi: `${API_BASE_URL}/marketplace/enquiry-responses/`,
    getAllCommoditiesMaster: `${API_BASE_URL}/app/user-commodity-master`,
    getProfileStats: `${API_BASE_URL}/marketplace/user-stats?user_id=`,
    getUserEnquiries: `${API_BASE_URL}/marketplace/user-enquiries?user_id=`,
    getUserResponses: `${API_BASE_URL}/marketplace/user-responses?user_id=`,
    getMandiRates: `${PROD_API_BASE_URL}/app/mandi-rate-all-locations`,
    chatbotApi: `${API_BASE_URL}/marketplace/marketplace-chatbot/`,
}