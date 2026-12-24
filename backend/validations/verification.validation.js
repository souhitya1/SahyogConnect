
const Joi = require("joi");

const verificationschema = Joi.object({
    address: Joi.string()
        .trim()
        .min(5)
        .max(200)
        .required()
        .messages({
            "string.empty": "Address is required",
            "string.min": "Address must contain at least 5 characters",
            "string.max": "Address cannot exceed 200 characters"
        }),

    experience: Joi.number()
        .integer()
        .min(0)
        .max(70)
        .required()
        .messages({
            "number.base": "Experience must be a number",
            "number.min": "Experience cannot be negative",
            "number.max": "Experience cannot exceed 70 years",
            "any.required": "Experience is required"
        }),

    idType: Joi.string()
        .valid("Aadhaar", "Voter ID")
        .required(),

    idNumber: Joi.when("idType", {
        is: "Aadhaar",
        then: Joi.string()
            .pattern(/^\d{4}$/)
            .required()
            .messages({
                "string.pattern.base": "Enter the last 4 digits of Aadhaar"
            }),

        otherwise: Joi.string()
            .pattern(/^[A-Za-z0-9]{10}$/)
            .required()
            .messages({
                "string.pattern.base": "Enter a valid 10-character Voter ID"
            })
    })
}).unknown(false);

const reviewschema = Joi.object({
    status: Joi.string()
        .valid("approved", "rejected")
        .required(),

    note: Joi.string()
        .trim()
        .max(500)
        .allow("")
        .default("")
}).unknown(false);

module.exports = {
    verificationschema,
    reviewschema
};
