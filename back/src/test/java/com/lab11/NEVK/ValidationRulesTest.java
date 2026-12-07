package com.lab11.NEVK;

import com.lab11.NEVK.dto.ProfileUpdateRequest;
import com.lab11.NEVK.dto.RegisterRequest;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ValidationRulesTest {
    @Test
    void registrationRejectsMalformedEmailAndShortPassword() {
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("Test");
        request.setLastName("User");
        request.setEmail("invalid-email");
        request.setPassword("short");

        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var violations = factory.getValidator().validate(request);

            assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("email")));
            assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("password")));
        }
    }

    @Test
    void registrationRequiresEmailDomainWithDot() {
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("Test");
        request.setLastName("User");
        request.setEmail("name@domain");
        request.setPassword("valid-password");

        try (var factory = Validation.buildDefaultValidatorFactory()) {
            assertTrue(factory.getValidator().validate(request).stream()
                    .anyMatch(v -> v.getPropertyPath().toString().equals("email")));

            request.setEmail("name@example.com");
            assertFalse(factory.getValidator().validate(request).stream()
                    .anyMatch(v -> v.getPropertyPath().toString().equals("email")));

            request.setEmail("a@" + ".".repeat(16_000) + " ");
            assertTrue(factory.getValidator().validate(request).stream()
                    .anyMatch(v -> v.getPropertyPath().toString().equals("email")));
        }
    }

    @Test
    void profileRejectsFutureBirthDate() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            ProfileUpdateRequest request = new ProfileUpdateRequest();
            request.setDateOfBirth(LocalDate.now().plusDays(1));
            var violations = validator.validate(request);

            assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("dateOfBirth")));
        }
    }
}
