const swaggerJSDoc = require('swagger-jsdoc');
const ui = require('swagger-ui-express');
const fs = require('node:fs');
const yaml = require('js-yaml');
const file = require.resolve('./docs/express-openapi.yaml');
const spec = swaggerJSDoc({
  definition: yaml.load(fs.readFileSync(file, 'utf8')),
  apis: [file.replaceAll('\\', '/')],
  failOnErrors: true
});
module.exports = app => {
  app.get('/openapi.json', (_, res) => res.json(spec));
  app.use('/api-docs', ui.serve, ui.setup(spec));
};
