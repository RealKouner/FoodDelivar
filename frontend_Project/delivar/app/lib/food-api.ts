export function getApiBaseUrl(): string {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/+$/, "");
  }

  const hostname = typeof window === "undefined" ? "localhost" : window.location.hostname;
  return `http://${hostname}:3000`;
}

export function getFoodListUrl(): string {
  return `${getApiBaseUrl()}/foodList`;
}

export function getUploadFoodUrl(): string {
  return `${getApiBaseUrl()}/uploadFood`;
}
