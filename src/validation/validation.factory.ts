import { BadRequestException, ValidationError } from '@nestjs/common';

export const validationExceptionFactory = (errors: ValidationError[]) => {
    const formatError = (error: ValidationError) => {
        // Handle nested errors (e.g. objects, arrays)
        if (error.children && error.children.length > 0) {
            // Flatten nested errors or keep specific structure?
            // The user wants "straight" answer. Let's recursively find the error.
            // But simple mapping is usually fine.
            return {
                field: error.property,
                errors: error.children.map(formatError),
            };
        }

        const constraints = error.constraints || {};
        const constraintKeys = Object.keys(constraints);
        const constraintValues = Object.values(constraints);

        let message = constraintValues.length > 0 ? constraintValues[0] : 'Invalid value';

        // Prioritize "missing" or "empty" errors to give the most direct feedback
        if (constraintKeys.includes('isNotEmpty')) {
            message = constraints['isNotEmpty'];
        } else if (constraintKeys.includes('isDefined')) {
            message = constraints['isDefined'];
        }

        return {
            field: error.property,
            message: message,
        };
    };

    const formattedErrors = errors.map(error => formatError(error));

    return new BadRequestException({
        message: 'Validation failed',
        errors: formattedErrors,
    });
};
