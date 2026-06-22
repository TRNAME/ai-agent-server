// 带重试的异步函数包装器
import {logger} from './logger.js';

export async function withRetry(fn, options = {}) {
    const {
        maxAttempts = 3,      // 最多重试3次
        delay = 1000,          // 每次间隔1秒
        backoff = 2,           // 退避倍数（1s, 2s, 4s）
        shouldRetry = (error) => true  // 默认所有错误都重试
    } = options;

    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            logger.debug('开始执行', {attempt, maxAttempts});
            const result = await fn();
            logger.info('执行成功', {attempt});
            return result;
        } catch (error) {

            lastError = error;
            logger.warn('执行失败', {attempt, error: error.message});

            if (!shouldRetry(error)) {
                logger.error('错误不可重试，直接抛出', { error: error.message });
                throw error;
            }

            if (attempt === maxAttempts) {
                logger.error('所有重试耗尽', {attempts: maxAttempts, lastError: error.message});
                break;
            }

            const waitTime = delay * Math.pow(backoff, attempt - 1);
            logger.info('等待后重试', {waitTime});
            await new Promise(r => setTimeout(r, waitTime));
        }
    }

    throw lastError;
}