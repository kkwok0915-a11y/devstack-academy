package com.example.shopping;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

// The app sends an id with each request. With it, you find the same tap in all logs.
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class RequestIdFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(RequestIdFilter.class);

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {

    String id = Optional.ofNullable(request.getHeader("X-Request-ID"))
        .filter(sent -> sent.matches("[0-9a-f-]{36}"))
        .orElseGet(() -> UUID.randomUUID().toString());
    response.setHeader("X-Request-ID", id);

    MDC.put("requestId", id);
    try {
      chain.doFilter(request, response);
      log.info("answered {} {} {}", request.getMethod(), request.getRequestURI(), response.getStatus());
    } finally {
      MDC.remove("requestId");
    }
  }
}
