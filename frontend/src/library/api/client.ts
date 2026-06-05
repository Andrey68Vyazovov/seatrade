import axios, { AxiosError } from 'axios';

import type { Config, IError, ILogger, Instance } from './types';

export class Client {
  instance!: Instance;

  constructor(config: Config, logger?: ILogger, createError?: (error: AxiosError) => IError) {
    this.instance = axios.create({ baseURL: config.base, withCredentials: true });

    this.instance.interceptors.request.use((request) => {
      if (config.token) {
        request.headers = request.headers || {};
        request.headers['Authorization'] = `Bearer ${config.token}`;
      }

      logger?.log('request', request);
      return request;
    }, Promise.reject);

    this.instance.interceptors.response.use(
      (axiosResponse) => {
        logger?.log('response', axiosResponse);
        return axiosResponse.data || axiosResponse;
      },

      (axiosError) => {
        logger?.log('error', axiosError);

        const error = createError?.(axiosError) ?? axiosError;

        return Promise.reject(error);
      }
    );
  }
}
