const environment = typeof process !== 'undefined' ? process.env : {};

export const env = {
  port: Number(environment.PORT) || 3333,
  corsOrigin: environment.CORS_ORIGIN || 'http://localhost:4200',
  f1ApiBaseUrl: environment.F1_API_BASE_URL || 'https://api.jolpi.ca/ergast/f1',
};
