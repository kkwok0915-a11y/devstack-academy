package com.example.shopping;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
class TokenService {

  static final String ISSUER = "shopping";
  static final String AUDIENCE = "shopping-api";

  record Tokens(String userId, String access, String refresh) {}
  private record Saved(String userId, UUID sessionId) {}

  private final JdbcClient db;
  private final JwtEncoder encoder;
  private final SecureRandom random = new SecureRandom();

  TokenService(JdbcClient db, JwtEncoder encoder) {
    this.db = db;
    this.encoder = encoder;
  }

  // A short access token, and a refresh token that lasts for 30 days and works once
  Tokens create(String userId, UUID sessionId) {
    var now = Instant.now();
    var claims = JwtClaimsSet.builder()
        .subject(userId)
        .issuer(ISSUER)
        .audience(List.of(AUDIENCE))
        .issuedAt(now)
        .expiresAt(now.plus(Duration.ofMinutes(10)))
        .build();
    var header = JwsHeader.with(MacAlgorithm.HS256).build();
    String access = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    String refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    db.sql("""
            INSERT INTO refresh_tokens (hash, user_id, session_id, expires_at)
            VALUES (:hash, :user, :session, now() + interval '30 days')
            """)
        .param("hash", sha256(refresh))
        .param("user", userId)
        .param("session", sessionId)
        .update();
    return new Tokens(userId, access, refresh);
  }

  Tokens use(String refreshToken) {
    // Checks and marks the token in one step, so it can never be used twice
    var saved = db.sql("""
            UPDATE refresh_tokens SET used_at = now()
            WHERE hash = :hash AND used_at IS NULL AND expires_at > now()
            RETURNING user_id, session_id
            """)
        .param("hash", sha256(refreshToken))
        .query(Saved.class)
        .optional();
    if (saved.isPresent()) return create(saved.get().userId(), saved.get().sessionId());

    // Used before: perhaps somebody has stolen it. End the whole session.
    endSession(refreshToken);
    throw Problem.signedOut();
  }

  void endSession(String refreshToken) {
    db.sql("""
            DELETE FROM refresh_tokens
            WHERE session_id = (SELECT session_id FROM refresh_tokens WHERE hash = :hash)
            """)
        .param("hash", sha256(refreshToken))
        .update();
  }

  private static String sha256(String text) {
    try {
      var digest = MessageDigest.getInstance("SHA-256");
      return HexFormat.of().formatHex(digest.digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException impossible) {
      throw new IllegalStateException(impossible);
    }
  }
}
