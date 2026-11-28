import { NextResponse } from "next/server";

export type ApiResponse<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code?: string;
    details?: unknown;
  };
};

export const ApiResponseHelper = {
  success<T>(data: T, message = "Success", status = 200) {
    return NextResponse.json<ApiResponse<T>>(
      { success: true, message, data },
      { status },
    );
  },

  error(
    message = "Something went wrong",
    status = 500,
    code?: string,
    details?: unknown,
  ) {
    return NextResponse.json<ApiResponse<null>>(
      {
        success: false,
        message,
        error: { code, details },
      },
      { status },
    );
  },

  created<T>(data: T, message = "Resource created") {
    return this.success(data, message, 201);
  },

  badRequest(message = "Bad Request") {
    return this.error(message, 400, "BAD_REQUEST");
  },

  forbidden(message = "You do not have permission to perform this action") {
    return this.error(message, 403, "FORBIDDEN");
  },

  unauthorized(message = "Authentication required") {
    return this.error(message, 401, "UNAUTHORIZED");
  },

  notFound(message = "Not Found") {
    return this.error(message, 404, "NOT_FOUND");
  },

  validationError(details: unknown, message = "Validation failed") {
    return this.error(message, 409, "VALIDATION_ERROR", details);
  },
};
