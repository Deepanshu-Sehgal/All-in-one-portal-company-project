// ===================== BASE URLs =====================
export const BASE_URL = "https://api.embtel.us";
export const BASE_URL_USER = `${BASE_URL}/Manager/api`;

export const IMAGE_URL = BASE_URL;

// ===================== AUTH =====================
export const LOGIN = "/login";
export const FORGOT_PASSWORD = "/forgot-password";
export const RESET_PASSWORD = "/set-new-password";
export const USER_DETAILS = "/view-profile";
export const UPLOAD_IMAGE = "/admin-image";
export const UPDATE_PROFILE = "/update-profile";
export const CHANGE_PASSWORD = "/change-password";
export const CHECKSECURITYCODE = "/check-security-code";

// ===================== DASHBOARD =====================
export const GET_DASHBOARD_DETAILS = "/get-all-users";
export const GET_USERS = "/get-all-users";

// ===================== LEADS =====================
export const GET_LEADS = "/get-leads";

// ===================== CATEGORY APIs =====================
export const CREATE_CATEGORY = "/category-create";
export const GET_ALL_CATEGORIES = "/category-all";
export const GET_CATEGORY_BY_ID = "/category"; // usage: /category/:id
export const UPDATE_CATEGORY = "/category"; // usage: /category/:id
export const DELETE_CATEGORY = "/category"; // usage: /category/:id

// ===================== SERVICE APIs =====================
export const CREATE_SERVICE = "/service-create";
export const GET_SERVICE_BY_SLUG = "/service"; // usage: /service/:slug
export const GET_ALL_SERVICES = "/service-all";
export const UPDATE_SERVICE = "/subservice"; // usage: /service/:id
export const DELETE_SERVICE = "/service"; // usage: /service/:id

export const CREATE_SUBSERVICE = "/subservice-create";
