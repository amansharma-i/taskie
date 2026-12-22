export class ApiResponse {
  static success(data, message = 'Success', statusCode = 200, pagination = null) {
    const body = {
      success: true,
      statusCode,
      message,
      data,
    };
    if (pagination) {
      body.pagination = pagination;
    }
    return body;
  }

  static created(data, message = 'Created') {
    return ApiResponse.success(data, message, 201);
  }
}

export default ApiResponse;
