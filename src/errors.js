export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);        // let Error set up .message and the stack trace
    this.status = status;
    this.details = details;
    this.name = 'HttpError';  // add our own field: which HTTP status to send
  }
}