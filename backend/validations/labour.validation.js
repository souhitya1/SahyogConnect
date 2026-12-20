
const Joi = require("joi");

const labourschema = Joi.object({
    category: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .required()
        .messages({
            "string.empty": "Please select a labour category",
            "any.required": "Category is required"
        }),

    skills: Joi.string()
        .allow("")
        .max(500)
        .default(""),

    bio: Joi.string()
        .trim()
        .allow("")
        .max(500)
        .default(""),

    hourlyRate: Joi.number()
        .positive()
        .max(100000)
        .required()
        .messages({
            "number.base": "Hourly rate must be a number",
            "number.positive": "Hourly rate must be greater than zero",
            "any.required": "Hourly rate is required"
        }),

    lng: Joi.number()
        .min(-180)
        .max(180)
        .required(),

    lat: Joi.number()
        .min(-90)
        .max(90)
        .required()
});

module.exports = { labourschema };
