package io.github.crewhub.service.auth;

import io.github.crewhub.common.exception.BusinessException;
import io.github.crewhub.dto.auth.request.LoginRequest;
import io.github.crewhub.dto.auth.request.SignUpRequest;
import io.github.crewhub.entity.auth.LoginFailUser;
import io.github.crewhub.entity.user.User;
import io.github.crewhub.enums.common.ErrorCode;
import io.github.crewhub.enums.user.UserStatus;
import io.github.crewhub.repository.user.UserRepository;
import io.github.crewhub.service.token.TokenService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final TokenService tokenService;
    private final LoginFailService loginFailService;
    private final LoginAttemptService loginAttemptService;

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email()).orElseThrow(
                () -> new BusinessException(ErrorCode.INVALID_LOGIN)
        );

        validatePassword(request.password(), user.getPassword());

        String accessToken = jwtProvider.generateToken(new CustomUserDetails(user));

        log.info("User login succeeded: userId={}", user.getId());

        return LoginResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .accessToken(accessToken)
                .build();
    }

    @Transactional
    public User signup(SignUpRequest request) {
        validateDuplicateUser(request);

        String email = trim(request.email());
        String username = trim(request.username());

        User user = User.builder()
                .username(request.username())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        String accessToken = jwtProvider.generateToken(new CustomUserDetails(savedUser));

        log.info("User signup succeeded: userId={}", savedUser.getId());

        return SignUpResponse.builder()
                .userId(savedUser.getId())
                .username(savedUser.getUsername())
                .accessToken(accessToken)
                .build();
    }

    private void validateDuplicateUser(SignUpRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BusinessException(ErrorCode.DUPLICATE_EMAIL);
        }
        if (userRepository.existsByUsername(request.username())) {
            throw new BusinessException(ErrorCode.DUPLICATE_USERNAME);
        }
    }

    private void validatePassword(
            String email,
            String rawPassword,
            String encodedPassword,
            LoginFailUser loginFailUser
    ) {
        if (!passwordEncoder.matches(rawPassword, encodedPassword)) {
            loginFailService.fail(loginFailUser);
            throw new BusinessException(ErrorCode.INVALID_LOGIN);
        }
        loginFailService.clear(email);
    }

    @Transactional
    public void logout(String accessToken) {
        tokenService.saveBlacklistAndMarkRefreshTokenRevoked(accessToken);
    }
}
