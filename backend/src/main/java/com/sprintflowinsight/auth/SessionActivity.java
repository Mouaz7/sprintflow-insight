package com.sprintflowinsight.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Tracks when the signed-in person last did something, separately from the session store's own
 * access time. Background polling touches the stored session on every request, so the store alone
 * would keep an idle session alive forever. Only writes and requests the browser marks with
 * {@link #ACTIVITY_HEADER} count as activity; everything else can only read the remaining time.
 */
@Component
public class SessionActivity {
  /** Sent by the web client while the person has recently used the keyboard or pointer. */
  public static final String ACTIVITY_HEADER = "X-SprintFlow-Activity";

  static final String LAST_ACTIVITY = SessionActivity.class.getName() + ".lastActivity";

  /** Avoids rewriting the stored session on every request in a burst. */
  private static final Duration WRITE_INTERVAL = Duration.ofSeconds(10);

  private final Duration idleTimeout;
  private final Clock clock;

  @Autowired
  public SessionActivity(
      @Value("${spring.session.timeout:${server.servlet.session.timeout:30m}}")
          Duration idleTimeout) {
    this(idleTimeout, Clock.systemUTC());
  }

  SessionActivity(Duration idleTimeout, Clock clock) {
    this.idleTimeout = idleTimeout;
    this.clock = clock;
  }

  public Duration idleTimeout() {
    return idleTimeout;
  }

  /** True when the request is something the person did, not background refreshing. */
  static boolean counts(HttpServletRequest request) {
    String method = request.getMethod();
    boolean read = "GET".equals(method) || "HEAD".equals(method) || "OPTIONS".equals(method);
    return !read || request.getHeader(ACTIVITY_HEADER) != null;
  }

  /** Seconds left before the session ends for inactivity, never negative. */
  public long remainingSeconds(HttpSession session) {
    Instant last = lastActivity(session);
    long left = Duration.between(clock.instant(), last.plus(idleTimeout)).toSeconds();
    return Math.max(0, left);
  }

  boolean expired(HttpSession session) {
    return session.getAttribute(LAST_ACTIVITY) instanceof Long
        && !clock.instant().isBefore(lastActivity(session).plus(idleTimeout));
  }

  /** Starts the inactivity clock for a session that has none, e.g. right after signing in. */
  void start(HttpSession session) {
    if (!(session.getAttribute(LAST_ACTIVITY) instanceof Long))
      session.setAttribute(LAST_ACTIVITY, clock.millis());
  }

  void record(HttpSession session) {
    Instant now = clock.instant();
    if (!(session.getAttribute(LAST_ACTIVITY) instanceof Long)
        || Duration.between(lastActivity(session), now).compareTo(WRITE_INTERVAL) >= 0)
      session.setAttribute(LAST_ACTIVITY, now.toEpochMilli());
  }

  private Instant lastActivity(HttpSession session) {
    return session.getAttribute(LAST_ACTIVITY) instanceof Long millis
        ? Instant.ofEpochMilli(millis)
        : clock.instant();
  }
}
