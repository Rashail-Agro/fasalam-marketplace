export const LocalStorage = {
    getToken: () => {
        return localStorage.getItem("token");
    },
    setToken: (token) => {
        localStorage.setItem("token", token);
    },
    removeToken: () => {
        localStorage.removeItem("token");
    },
    getUser: () => {
        return JSON.parse(localStorage.getItem("user"));
    },
    setUser: (user) => {
        localStorage.setItem("user", user);
    },
    removeUser: () => {
        localStorage.removeItem("user");
    },
}