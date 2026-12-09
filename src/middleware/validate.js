import { HttpError } from '../errors.js';

export function validate(schema, source = 'body'){
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return next(new HttpError(400, 'Validation failed', 
                result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
            ));
        }
        req.validated ??= {};
        req.validated[source] = result.data;
        return next();
    }
}