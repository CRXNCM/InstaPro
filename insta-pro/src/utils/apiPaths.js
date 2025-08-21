// API Endpoints
export const BASE_URL = 'http://localhost:5000';

export const API_PATHS = {
    AUTH: {
        LOGIN: '/api/v1/auth/login',
        REGISTER: '/api/v1/auth/register',
        GET_USER_INFO: '/api/v1/auth/getUser',
        UPDATE_PROFILE: '/api/v1/auth/update-profile',
        CHANGE_PASSWORD: '/api/v1/auth/change-password',
    },
    USERS: {
        SEARCH: '/api/v1/users/search',
        GET_BY_ID: '/api/v1/users/:id',
        FOLLOW: '/api/v1/users/follow',
        UNFOLLOW: '/api/v1/users/unfollow',
    },
    POSTS: {
        GET_USER_POSTS: '/api/v1/posts/user',
    }

}
