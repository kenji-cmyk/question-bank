export interface ODataResponse<T> {
    '@odata.context'?: string;
    '@odata.count'?: number;
    '@odata.nextLink'?: string;
    value: T[];
}