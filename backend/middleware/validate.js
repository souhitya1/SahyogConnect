
module.exports = (schema, source = "body") => {
    return (req, res, next) => {
        const data = req[source];

        if (!data) {
            return res.status(400).json({
                success: false,
                error: `Request ${source} is missing`
            });
        }

        const { error, value } = schema.validate(data, {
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
