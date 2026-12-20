
const Joi = require("joi");

const reviewSchema = Joi.object({
    bookingId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            "string.pattern.base": "Invalid booking ID",
            "any.required": "Booking ID is required"
        }),

    rating: Joi.number()
        .integer()
        .min(1)
        .max(5)
        .required()
        .messages({
            "number.base": "Rating must be a number",
            "number.integer": "Rating must be a whole number",
            "number.min": "Rating must be at least 1",
            "number.max": "Rating cannot exceed 5"
        }),

    comment: Joi.string()
        .trim()
        .max(1000)
        .allow("")
        .default("")
});
const reviewParamsSchema = Joi.object({
    labourId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
});

module.exports = { reviewSchema , reviewParamsSchema};
