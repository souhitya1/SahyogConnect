module.exports = (schema, source = "body") => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true,
            convert: true
        });

        if (error) {
            return res.status(400).json({
                success: false,
                errors: error.details.map(detail => detail.message)
            });
        }

        if (source === "query") {
            req.validatedQuery = value;
        } else {
            req[source] = value;
        }

        next();
    };
};