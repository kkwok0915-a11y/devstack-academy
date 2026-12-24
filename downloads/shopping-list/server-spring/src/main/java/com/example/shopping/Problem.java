package com.example.shopping;

import org.springframework.http.HttpStatus;

// Throw this anywhere, and the app gets an answer that it understands.
class Problem extends RuntimeException {

  final HttpStatus status;
  final String code;

  Problem(HttpStatus status, String code, String title) {
    super(title);
    this.status = status;
    this.code = code;
  }

  static Problem signedOut() {
    return new Problem(HttpStatus.UNAUTHORIZED, "signed_out", "Please sign in");
  }

  static Problem noSuchList() {
    return new Problem(HttpStatus.NOT_FOUND, "no_such_list", "No such list");
  }

  static Problem noSuchPerson() {
    return new Problem(HttpStatus.NOT_FOUND, "no_such_person", "There is nobody with this name");
  }

  static Problem nothingHere() {
    return new Problem(HttpStatus.NOT_FOUND, "not_found", "There is nothing at this address");
  }
}
