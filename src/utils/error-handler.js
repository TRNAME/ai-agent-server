// 自定义错误类
export class AppError extends Error {
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;  // 可预期的业务错误
    }
}

// 全局错误处理中间件（Express用）
export function globalErrorHandler(err, req, res, next) {
    console.error(`[ERROR] ${err.code || 'UNKNOWN'}: ${err.message}`);

    // 可预期的错误
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                code: err.code,
                message: err.message
            }
        });
    }

    // 未知的程序错误
    return res.status(500).json({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: '服务器内部错误'
        }
    });
}