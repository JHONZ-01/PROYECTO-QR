import { createBrandQr } from "./create-qr.js";

/**
 * Inicializa el QR de una marca a partir de su JSON de config.
 */
export function bootBrand(config) {
  if (!config?.url || !config?.qr) {
    console.error("[bootBrand] Config inválida: se requieren `url` y `qr`.");
    return null;
  }

  return createBrandQr({
    data: config.url,
    ...config.qr,
  });
}