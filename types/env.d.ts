declare namespace NodeJS {
  interface ProcessEnv {
    EMAIL_HOST: string;
    EMAIL_PORT: string; // keep as string; parse where needed
    EMAIL_USERNAME: string;
    EMAIL_PASSWORD: string;
  }
}
