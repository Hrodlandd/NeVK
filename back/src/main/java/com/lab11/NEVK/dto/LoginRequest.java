package com.lab11.NEVK.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class LoginRequest {
    @NotBlank(message = "Укажите email")
    @Email(message = "Введите email в правильном формате")
    @Pattern(
            regexp = "^[^\\s@]+@[^\\s@.]+(\\.[^\\s@.]+)+$",
            message = "Email должен содержать домен с точкой, например name@example.com"
    )
    @Size(max = 254, message = "Email не должен превышать 254 символа")
    private String email;

    @NotBlank(message = "Укажите пароль")
    @Size(min = 8, max = 72, message = "Пароль должен содержать от 8 до 72 символов")
    private String password;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
