package com.sprintflowinsight.auth;

import static org.assertj.core.api.Assertions.assertThat;

import com.sprintflowinsight.support.HttpFlowTest;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;

/** WCAG 2.2.1: idle sessions end on time, background refreshes do not extend them. */
class SessionTimeoutFlowTest extends HttpFlowTest {
  @Autowired private FindByIndexNameSessionRepository<? extends Session> sessions;

  @Test
  void statusReportsTheConfiguredIdleTimeout() {
    registerTestUser();
    var status = request(HttpMethod.GET, "/api/auth/session", null);
    assertThat(status.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(seconds(status, "idleTimeoutSeconds")).isEqualTo(1800);
    assertThat(seconds(status, "remainingSeconds")).isBetween(1790L, 1800L);
  }

  @Test
  void backgroundReadsDoNotExtendButActivityAndExtendDo() {
    registerTestUser();
    idleFor(Duration.ofMinutes(20));

    assertThat(request(HttpMethod.GET, "/api/projects", null).getStatusCode())
        .isEqualTo(HttpStatus.OK);
    assertThat(remaining()).isBetween(590L, 600L);

    var headers = cookieHeaders();
    headers.set(SessionActivity.ACTIVITY_HEADER, "1");
    assertThat(
            rest.exchange("/api/projects", HttpMethod.GET, new HttpEntity<>(headers), Map.class)
                .getStatusCode())
        .isEqualTo(HttpStatus.OK);
    assertThat(remaining()).isBetween(1790L, 1800L);

    idleFor(Duration.ofMinutes(25));
    var extended = request(HttpMethod.POST, "/api/auth/session/extend", null);
    assertThat(extended.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(seconds(extended, "remainingSeconds")).isBetween(1790L, 1800L);
  }

  @Test
  void anIdleSessionEndsWithAnExplicitProblemAndCannotBeReused() {
    registerTestUser();
    idleFor(Duration.ofMinutes(31));

    var expired = request(HttpMethod.GET, "/api/projects", null);
    assertThat(expired.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(expired.getBody()).containsEntry("code", "SESSION_EXPIRED");
    assertThat((String) expired.getBody().get("detail")).contains("30 minutes");

    var after = request(HttpMethod.GET, "/api/auth/me", null);
    assertThat(after.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(after.getBody()).containsEntry("code", "UNAUTHENTICATED");
  }

  private long remaining() {
    return seconds(request(HttpMethod.GET, "/api/auth/session", null), "remainingSeconds");
  }

  private static long seconds(ResponseEntity<Map> response, String field) {
    return ((Number) response.getBody().get(field)).longValue();
  }

  /** Moves the recorded last activity back, as if the person had left the tab alone. */
  private void idleFor(Duration idle) {
    backdate(sessions, userRepository.findByEmail(testEmail).orElseThrow().getId(), idle);
  }

  private static <S extends Session> void backdate(
      FindByIndexNameSessionRepository<S> repository, long userId, Duration idle) {
    var stored =
        repository.findByIndexNameAndIndexValue(
            FindByIndexNameSessionRepository.PRINCIPAL_NAME_INDEX_NAME, "user:" + userId);
    assertThat(stored).hasSize(1);
    S session = stored.values().iterator().next();
    session.setAttribute(
        SessionActivity.LAST_ACTIVITY, Instant.now().minus(idle).toEpochMilli());
    repository.save(session);
  }
}
