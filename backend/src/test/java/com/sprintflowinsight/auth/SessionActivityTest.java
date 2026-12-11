package com.sprintflowinsight.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;

class SessionActivityTest {
  private final MutableClock clock = new MutableClock(Instant.parse("2026-12-01T10:00:00Z"));
  private final SessionActivity activity = new SessionActivity(Duration.ofMinutes(30), clock);

  @Test
  void onlyWritesAndMarkedReadsCountAsActivity() {
    assertThat(SessionActivity.counts(new MockHttpServletRequest("GET", "/api/projects")))
        .isFalse();
    assertThat(SessionActivity.counts(new MockHttpServletRequest("OPTIONS", "/api/projects")))
        .isFalse();
    assertThat(SessionActivity.counts(new MockHttpServletRequest("POST", "/api/tasks"))).isTrue();
    var marked = new MockHttpServletRequest("GET", "/api/projects");
    marked.addHeader(SessionActivity.ACTIVITY_HEADER, "1");
    assertThat(SessionActivity.counts(marked)).isTrue();
  }

  @Test
  void countsDownFromTheLastActivityAndExpiresAtTheLimit() {
    var session = new MockHttpSession();
    assertThat(activity.expired(session)).isFalse();
    activity.start(session);
    assertThat(activity.remainingSeconds(session)).isEqualTo(1800);

    clock.advance(Duration.ofMinutes(29));
    activity.start(session);
    assertThat(activity.remainingSeconds(session)).isEqualTo(60);
    assertThat(activity.expired(session)).isFalse();

    clock.advance(Duration.ofMinutes(1));
    assertThat(activity.remainingSeconds(session)).isZero();
    assertThat(activity.expired(session)).isTrue();
  }

  @Test
  void recordingRestartsTheClockButSkipsRewritesWithinTenSeconds() {
    var session = new MockHttpSession();
    activity.record(session);
    clock.advance(Duration.ofSeconds(5));
    activity.record(session);
    assertThat(activity.remainingSeconds(session)).isEqualTo(1795);
    clock.advance(Duration.ofSeconds(5));
    activity.record(session);
    assertThat(activity.remainingSeconds(session)).isEqualTo(1800);
  }

  private static final class MutableClock extends Clock {
    private Instant now;

    MutableClock(Instant now) {
      this.now = now;
    }

    void advance(Duration duration) {
      now = now.plus(duration);
    }

    @Override
    public Instant instant() {
      return now;
    }

    @Override
    public java.time.ZoneId getZone() {
      return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(java.time.ZoneId zone) {
      return this;
    }
  }
}
