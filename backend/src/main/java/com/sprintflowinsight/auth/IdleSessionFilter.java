package com.sprintflowinsight.auth;

import com.sprintflowinsight.common.error.ErrorCode;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

/**
 * Ends a signed-in session after the configured time without activity (WCAG 2.2.1 pairs this with
 * the warning in the web client). Background requests can read the remaining time but do not
 * extend it; see {@link SessionActivity}.
 */
final class IdleSessionFilter extends OncePerRequestFilter {
  private static final Logger SECURITY_LOG = LoggerFactory.getLogger("security.events");

  private final SessionActivity activity;
  private final SecurityContextRepository contexts;
  private final ObjectMapper json;

  IdleSessionFilter(
      SessionActivity activity, SecurityContextRepository contexts, ObjectMapper json) {
    this.activity = activity;
    this.contexts = contexts;
    this.json = json;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    String path = request.getRequestURI().substring(request.getContextPath().length());
    return !path.startsWith("/api/") && !path.equals("/ws") && !path.startsWith("/ws/");
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    var session = request.getSession(false);
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    if (session == null
        || authentication == null
        || !authentication.isAuthenticated()
        || authentication instanceof AnonymousAuthenticationToken) {
      chain.doFilter(request, response);
      return;
    }
    if (activity.expired(session)) {
      session.invalidate();
      SecurityContextHolder.clearContext();
      contexts.saveContext(SecurityContextHolder.createEmptyContext(), request, response);
      SECURITY_LOG.info("Ended a session after inactivity.");
      SecurityConfiguration.writeProblem(
          json,
          request,
          response,
          ErrorCode.SESSION_EXPIRED,
          "You were signed out after "
              + activity.idleTimeout().toMinutes()
              + " minutes without activity. Sign in again to continue.");
      return;
    }
    if (SessionActivity.counts(request)) activity.record(session);
    else activity.start(session);
    chain.doFilter(request, response);
  }
}
