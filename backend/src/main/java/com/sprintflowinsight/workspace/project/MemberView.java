package com.sprintflowinsight.workspace.project;

/**
 * A project member as the API returns it. The display name lets the board show people by name;
 * it is null only when the account has none, and clients then fall back to the email.
 */
public record MemberView(Long id, Long projectId, String email, String role, String displayName) {}
