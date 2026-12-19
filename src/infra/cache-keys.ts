/** Todas las claves de caché salen de aquí. Al cambiar la forma de un valor, sube la versión. */
const prefix = 'resuelve:v1';

export const cacheKeys = {
  categories: (): string => `${prefix}:catalog:categories`,
};
