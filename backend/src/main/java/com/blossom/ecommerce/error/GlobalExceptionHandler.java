package com.blossom.ecommerce.error;

import java.sql.SQLException;
import java.util.Map;
import java.util.TreeMap;

import org.apache.tomcat.util.http.InvalidParameterException;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.exc.InvalidTypeIdException;

/** Turns every error into the same application/problem+json format. */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	private static final String INVALID_VALUE = "has an invalid value";

	@ExceptionHandler
	ProblemDetail handle(NotFoundException exception) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
	}

	@ExceptionHandler
	ProblemDetail handle(ConflictException exception) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, exception.getMessage());
	}

	@ExceptionHandler
	ProblemDetail handle(UnauthorizedException exception) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, exception.getMessage());
	}

	@ExceptionHandler
	ProblemDetail handle(InvalidFieldException exception) {
		return validationProblem(Map.of(exception.getField(), exception.getMessage()));
	}

	/** Missing, altered or expired token. */
	@ExceptionHandler
	ResponseEntity<ProblemDetail> handle(AuthenticationException exception) {
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
				.header(HttpHeaders.WWW_AUTHENTICATE, "Bearer")
				.body(ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "Sign in to continue"));
	}

	@ExceptionHandler
	ProblemDetail handle(AccessDeniedException exception) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, "You do not have permission to do this");
	}

	/** Problems that only the database can detect, such as two simultaneous registrations with one email. */
	@ExceptionHandler
	ProblemDetail handle(DataIntegrityViolationException exception) {
		// SQL states that start with 22 mean invalid data, for example a null character inside a text.
		if (NestedExceptionUtils.getMostSpecificCause(exception) instanceof SQLException sql
				&& sql.getSQLState() != null && sql.getSQLState().startsWith("22")) {
			return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "The request contains an invalid value");
		}
		return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "The request conflicts with existing data");
	}

	/** Tomcat could not decode the query, for example "?name=50%". */
	@ExceptionHandler
	ProblemDetail handle(InvalidParameterException exception) {
		return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "The request contains an invalid value");
	}

	/** Spring cannot decode an order like "?sort=%25". No field contains "%", so any other case is a real failure. */
	@ExceptionHandler
	ProblemDetail handle(IllegalArgumentException exception, WebRequest request) {
		String[] sort = request.getParameterValues("sort");
		if (sort != null && String.join("", sort).contains("%")) {
			return validationProblem(Map.of("sort", INVALID_VALUE));
		}
		return handle(exception);
	}

	/** Logs the cause and hides it from the client. */
	@ExceptionHandler
	ProblemDetail handle(Exception exception) {
		logger.error("Unexpected error", exception);
		return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");
	}

	/** Reports every invalid field of a body or a search. */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		Map<String, String> errors = new TreeMap<>();
		for (FieldError error : exception.getFieldErrors()) {
			// The default message of a failed conversion exposes Java class names.
			String message = error.isBindingFailure() ? INVALID_VALUE : error.getDefaultMessage();
			errors.merge(error.getField(), message, (first, second) -> first + "; " + second);
		}
		return handleExceptionInternal(exception, validationProblem(errors), headers, status, request);
	}

	/** Names the field when the JSON is correct but one value has the wrong type. */
	@Override
	protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException exception,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		String field = exception.getCause() instanceof JacksonException cause ? fieldPath(cause) : "";
		ProblemDetail problem = field.isEmpty()
				? ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "The request body is missing or malformed")
				: validationProblem(Map.of(field, INVALID_VALUE));
		return handleExceptionInternal(exception, problem, headers, status, request);
	}

	private ProblemDetail validationProblem(Map<String, String> errors) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Validation failed");
		problem.setProperty("errors", errors);
		return problem;
	}

	/** Writes the location the same way as the validation errors, for example items[0].quantity. */
	private String fieldPath(JacksonException exception) {
		// Jackson gives no path when the "type" of a product is missing or unknown.
		if (exception instanceof InvalidTypeIdException) {
			return "type";
		}
		StringBuilder path = new StringBuilder();
		for (JacksonException.Reference step : exception.getPath()) {
			if (step.getPropertyName() == null) {
				path.append('[').append(step.getIndex()).append(']');
			} else {
				path.append(path.isEmpty() ? "" : ".").append(step.getPropertyName());
			}
		}
		return path.toString();
	}
}
