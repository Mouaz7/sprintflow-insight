package com.sprintflowinsight.auth;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lets the web client warn before the session ends for inactivity, and extend it on request. */
@RestController
@RequestMapping("/api/auth/session")
public class SessionController {
  private final SessionActivity activity;
  private final SessionUser sessionUser;

  public SessionController(SessionActivity activity, SessionUser sessionUser) {
    this.activity = activity;
    this.sessionUser = sessionUser;
  }

  public record SessionStatus(long idleTimeoutSeconds, long remainingSeconds) {}

  /** Reading the status never counts as activity, so polling it cannot keep a session alive. */
  @GetMapping
  public SessionStatus status(HttpSession session) {
    sessionUser.id(session);
    return new SessionStatus(
        activity.idleTimeout().toSeconds(), activity.remainingSeconds(session));
  }

  /** A write, so the idle filter has already recorded it as activity. */
  @PostMapping("/extend")
  public SessionStatus extend(HttpSession session) {
    return status(session);
  }
}
