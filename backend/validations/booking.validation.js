
const Joi = require("joi");

const createbookingschema = Joi.object({
    labourId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            "string.pattern.base": "Invalid labour profile ID",
            "any.required": "Labour profile ID is required"
        }),

    category: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .required()
        .messages({
            "string.empty": "Category is required",
            "any.required": "Category is required"
        }),

    scheduledAt: Joi.date()
        .iso()
        .greater("now")
        .required()
        .messages({
            "date.base": "Invalid booking date",
            "date.greater": "Booking date must be in the future",
            "any.required": "Scheduled date is required"
        }),
        
        durationHours: Joi.number()
        .integer()
        .min(1)
        .max(8)
        .required()
});

const progressschema = Joi.object({
    status: Joi.string()
        .valid("on_the_way", "arrived", "work_started", "completed")
        .required()
        .messages({
            "any.only": "Invalid booking progress status",
            "any.required": "Booking status is required"
        })
}).unknown(false);
const bookingIdParamsSchema = Joi.object({
    id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
}).unknown(false);

const userIdParamsSchema = Joi.object({
    userId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
}).unknown(false);

const labourIdParamsSchema = Joi.object({
    labourId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
}).unknown(false);

module.exports = {
    createbookingschema,
    progressschema,
    bookingIdParamsSchema,
    userIdParamsSchema,
    labourIdParamsSchema
};
