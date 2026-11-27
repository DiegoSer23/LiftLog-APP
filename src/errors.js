export class HttpError extends Error {
  constructor(status, message) {
    super(message);        // let Error set up .message and the stack trace
    this.status = status;  // add our own field: which HTTP status to send
    this.name = 'HttpError';
  }
}