const errorMiddleware = (error, req, res, next) => {
    let statusCode = error.statusCode || error.status || res.statusCode;

    if (!statusCode || statusCode === 200) {
        statusCode = 500;
    }

    let message = error.message || "Internal Server Error";

    if (error.type === "entity.too.large") {
        statusCode = 413;
        message = "Request body is too large. Maximum allowed size is 10KB.";
    }

    if (error instanceof SyntaxError && error.status === 400) {
        statusCode = 400;
        message = "Invalid JSON format.";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorMiddleware;