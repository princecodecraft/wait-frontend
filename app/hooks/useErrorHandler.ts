"use client";
import { useRouter } from "next/navigation";
import { useToast } from '@/hooks/useToast';

export function useErrorHandler() {
  const router = useRouter();
  const {  error } = useToast();

  const handleError = (error: any) => {
    console.error("Caught Error:", error);

    // Service Down (network or 5xx from server)
    if (!error?.response) {
      error("Service is currently down. Redirecting...");
      router.push("/service-down");
      return;
    }

    const status = error.response?.status;
    const data = error.response?.data;

    // Extract message
    const message =
      data?.message || data?.error || error.message || "An error occurred";

    // Handle specific status codes
    if (status >= 500) {
      error("Server error. Redirecting to service down...");
      router.push("/service-down");
    } else if (status === 401) {
      error("Unauthorized. Please login again.");
    } else if (status === 422) {
      error(Array.isArray(data?.errors) ? data.errors.join(", ") : message);
    } else {
      error(message);
    }
  };

  return { handleError };
}
