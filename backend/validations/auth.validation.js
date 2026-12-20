const joi = require("joi");
const signupschema = joi.object({
    name: joi.string()
    .trim()
    .min(8)
    .max(30)
    .required(),
    phone: joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
        "string.pattern.base": "Enter a valid 10-digit Indian mobile number"
    }),
    email: joi.string()
    .trim()
    .email()
    .lowercase()
    .required(),
    password: joi.string()
    .min(8)
        .max(30)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
        .required()
        .messages({
            "string.min": "Password must contain at least 8 characters",
            "string.pattern.base": "Password must include uppercase, lowercase, number and special character"
        }),
    role: joi.string()
        .valid("user", "laborer")
        .required()
})
const loginschema = joi.object({
    email: joi.string()
         .trim()
         .email()
         .lowercase()
         .required()
         .messages({
            "string.email": "Enter a valid email address",
            "any.required": "Email is required"
         }),
    password: joi.string()
             .min(1)
             .max(128)
             .required()
             .messages({
                "any.required": "Password is required",
            "string.empty": "Password is required"
             })  
});
module.exports = {signupschema, loginschema}