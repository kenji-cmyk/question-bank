import type { ODataResponse } from '../types/odata';
import type { Questionnaire } from '../types/questionnaire';
import { apiClient } from './axiosClient';

export const questionnaireApi = {
    getAll: async (page = 1, size = 10) => {
        const { data } = await apiClient.get<
            ODataResponse<Questionnaire>
        >('/Questionnaires', {
            params: {
                $top: size,
                $skip: (page - 1) * size,
                $count: true
            }
        });

        return data;
    },

    getById: async (id: string) => {
        const { data } = await apiClient.get<Questionnaire>(
            `/Questionnaires(${id})`
        );

        return data;
    },

    create: async (payload: Partial<Questionnaire>) => {
        const { data } = await apiClient.post(
            '/Questionnaires',
            payload
        );

        return data;
    },

    update: async (
        id: string,
        payload: Partial<Questionnaire>
    ) => {
        return apiClient.patch(
            `/Questionnaires(${id})`,
            payload
        );
    },

    delete: async (id: string) => {
        return apiClient.delete(`/Questionnaires(${id})`);
    }
};