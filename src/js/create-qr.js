/**
 * Wrapper único sobre QRCodeStyling.
 */
import QRCodeStyling from "qr-code-styling";

export function createBrandQr(options) {
  const {
    elementId = "qrcode",
    data,
    image,
    width = 170,
    height = 170,
    dotsColor,
    dotsGradient,
    cornerSquare,
    cornerDot,
    imageSize = 0.35,
    dotsType = "extra-rounded",
  } = options;

  if (!data) {
    console.error("[createBrandQr] Falta la opción `data` (URL del QR).");
    return null;
  }

  const mount = document.getElementById(elementId);
  if (!mount) {
    console.error(`[createBrandQr] No se encontró #${elementId}`);
    return null;
  }

  const dotsOptions = dotsGradient
    ? { type: dotsType, gradient: dotsGradient }
    : { type: dotsType, color: dotsColor };

  const qrCode = new QRCodeStyling({
    width,
    height,
    type: "svg",
    data,
    image,
    dotsOptions,
    backgroundOptions: {
      color: "#ffffff",
    },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: 5,
      imageSize,
      hideBackgroundDots: true,
    },
    cornersSquareOptions: {
      type: "extra-rounded",
      color: cornerSquare || dotsColor || "#000000",
    },
    cornersDotOptions: {
      type: "dot",
      color: cornerDot || dotsColor || "#000000",
    },
    qrOptions: {
      errorCorrectionLevel: "H",
    },
  });

  qrCode.append(mount);
  return qrCode;
}