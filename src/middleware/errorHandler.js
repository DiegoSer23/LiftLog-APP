export function errorHandler(err, req, res, next) {
  // TODO: your Stage 2 catch-block logic goes here
  // TODO: express.json() throws on bad JSON with err.type === 'entity.parse.failed'
  //       → should become a 400, not a 500
}