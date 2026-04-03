// Zod validation middleware factory
// Usage: validate(schema) for body, validate(schema, "query") for query params

export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }
    // Attach parsed/coerced data back
    req[source] = result.data;
    return next();
  };
};
