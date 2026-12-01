// src/services/distributors/distributor.service.ts

export interface DistributorInquiryPayload {
  name: string;
  email_address: string;
  phone: string;
  message: string;
}

export interface DistributorInquiryResponse {
  id: string;
}

export class DistributorServiceError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'DistributorServiceError';
    this.statusCode = statusCode;
  }
}

/**
 * Submits a new distributor inquiry to the external backend API.
 */
export async function submitDistributorInquiry(
  payload: DistributorInquiryPayload
): Promise<DistributorInquiryResponse> {
  const apiUrl = import.meta.env.BACKEND_API_URL;
  const apiKey = import.meta.env.BACKEND_API_KEY;

  if (!apiUrl || !apiKey) {
    throw new DistributorServiceError('Distributor API configuration is missing', 500);
  }

  const endpoint = `${apiUrl.replace(/\/+$/, '')}/forms/new-distributor/submit`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    console.error(
      `[distributor.service] API error (${response.status}):`,
      errorBody || response.statusText
    );
    throw new DistributorServiceError('Failed to process distributor inquiry', response.status);
  }

  let responseData: Record<string, unknown> | null = null;
  try {
    responseData = (await response.json()) as Record<string, unknown>;
  } catch {
    responseData = null;
  }

  const nestedData =
    responseData?.data && typeof responseData.data === 'object'
      ? (responseData.data as Record<string, unknown>)
      : null;
  const remoteId = responseData?.id ?? nestedData?.id;
  const id =
    typeof remoteId === 'string' && remoteId.length > 0
      ? remoteId
      : typeof remoteId === 'number'
        ? String(remoteId)
        : crypto.randomUUID();

  return { id };
}
