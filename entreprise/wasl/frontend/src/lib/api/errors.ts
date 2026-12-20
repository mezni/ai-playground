import axios from 'axios'

interface ApiErrorResponse {
  detail?: string | Array<{
    msg?: string
    loc?: Array<string | number>
  }>
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.data?.detail) {
      const detail = error.response.data.detail

      if (typeof detail === 'string') {
        return detail
      }

      return detail
        .map((item) => item.msg ?? 'Validation error')
        .join(', ')
    }

    if (error.code === 'ECONNABORTED') {
      return 'The server took too long to respond.'
    }

    if (!error.response) {
      return 'Unable to connect to the Wasl API.'
    }

    return `Request failed with status ${error.response.status}.`
  }

  return 'An unexpected error occurred.'
}
