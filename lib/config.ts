export const getApiBaseUrl = () => {
    const baseUrl = process.env.API_BASE_URL ??
        process.env.NEXT_PUBLIC_API_BASE_URL;

    if (!baseUrl && process.env.NODE_ENV !== "production") {
        console.warn(
            "API base URL is not configured. Set API_BASE_URL or NEXT_PUBLIC_API_BASE_URL.",
        );
    }

    return baseUrl ?? "http://localhost:8080";
};
