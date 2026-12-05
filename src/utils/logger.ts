const PREFIX = '[StarshipDesigner]';

export const logger = {
  info: (message: string, ...args: unknown[]): void => {
    console.info('%s INFO  %s', PREFIX, message, ...args);
  },
  error: (message: string, ...args: unknown[]): void => {
    console.error('%s ERROR %s', PREFIX, message, ...args);
  },
};
