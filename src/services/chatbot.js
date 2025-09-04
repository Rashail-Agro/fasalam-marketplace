import axios from 'axios';
import { Apis } from '../constants/apis';

export const chatbotService = {
    // Send a message to chatbot
    sendMessage: async ({ message, language = 'en', userId = null, lat = null, lon = null, audioFile = null }) => {
        const formData = new FormData();
        formData.append('message', message);
        formData.append('language', language);
        if (userId) formData.append('user_id', userId);
        if (lat != null) formData.append('lat', lat);
        if (lon != null) formData.append('lon', lon);
        if (audioFile) formData.append('voice', audioFile, 'voice-message.wav');

        const config = {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Token ${localStorage.getItem('token')}`,
            },
        };

        try {
            const response = await axios.post(`${Apis.chatbotApi}`, formData, config);
            return response.data;
        } catch (error) {
            console.error('Chatbot service error:', error);
            throw error;
        }
    },
};

// Chat limit helpers
const CHAT_STORAGE_KEYS = {
    CHAT_COUNT: 'fasalam_chat_count',
    LAST_RESET_DATE: 'fasalam_last_reset_date',
    VOICE_CHAT_COUNT: 'fasalam_voice_chat_count',
};

const setChatCount = (count) => {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(CHAT_STORAGE_KEYS.CHAT_COUNT, String(count));
        }
    } catch { }
};

const setVoiceChatCount = (count) => {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(CHAT_STORAGE_KEYS.VOICE_CHAT_COUNT, String(count));
        }
    } catch { }
};

const getLastResetDate = () => {
    try {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(CHAT_STORAGE_KEYS.LAST_RESET_DATE);
        }
        return null;
    } catch {
        return null;
    }
};

const setLastResetDate = () => {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(CHAT_STORAGE_KEYS.LAST_RESET_DATE, new Date().toDateString());
        }
    } catch { }
};

export const chatLimit = {
    // Unlimited messages - no restrictions
    getUsed: () => 0,
    getVoiceUsed: () => 0,
    getRemaining: () => 999, // Always show high number
    getVoiceRemaining: () => 999, // Always show high number
    canSend: () => true, // Always allow sending
    canSendVoice: () => true, // Always allow voice sending
    markUsed: () => { }, // No-op
    markVoiceUsed: () => { }, // No-op
};
