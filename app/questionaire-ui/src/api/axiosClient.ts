import axios from 'axios';

export const apiClient = axios.create({
    baseURL: '/odata/v4/questionnaire',
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
    },
    timeout: 15000
});