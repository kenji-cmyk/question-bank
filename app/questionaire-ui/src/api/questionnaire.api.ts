import type { ODataResponse } from '../types/odata';
import type { Questionnaire, QuestionnairePreview, QuestionnaireSummary } from '../types/questionnaire';
import { apiClient } from './axiosClient';

const catalogRequest = {
    headers: { 'Accept-Language': 'vi' },
    paramsSerializer: { encode: encodeURIComponent }
};
const summaryFields = 'ID,number,version,name,description,type,status,modifiedAt';

export const questionnaireApi = {
    listCatalog: async (signal: AbortSignal) => {
        const items: QuestionnaireSummary[] = [];
        const batchSize = 100;
        let hasMore = true;

        while (hasMore) {
            const { data } = await apiClient.get<ODataResponse<QuestionnaireSummary>>('/Questionnaires', {
                ...catalogRequest,
                signal,
                params: {
                    $select: summaryFields,
                    $orderby: 'number asc,ID asc',
                    $top: batchSize,
                    $skip: items.length,
                    $count: true
                }
            });
            items.push(...data.value);
            hasMore = data.value.length > 0 && (
                data['@odata.count'] === undefined
                    ? data.value.length === batchSize || Boolean(data['@odata.nextLink'])
                    : items.length < data['@odata.count']
            );
        }

        return items;
    },

    getPreview: async (id: string, signal: AbortSignal) => {
        const { data } = await apiClient.get<QuestionnairePreview>(`/Questionnaires(${id})`, {
            ...catalogRequest,
            signal,
            params: {
                $select: `${summaryFields},introduction`,
                $expand: 'questions($orderby=createdAt asc,ID asc;$expand=answers($orderby=sequence asc,ID asc))'
            }
        });
        return data;
    },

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
