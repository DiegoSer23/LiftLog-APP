export function logger(req, res, next) {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;

        logger.info({
            method: req.method,
            ulr: req.originalUrl || req.url,
            statusCode: res.statusCode,
            duration: `${durationMs}ms`
        });
    });

    next();
}