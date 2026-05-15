const express = require('express');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const cors = require('cors');
const routes = require('../api/routes');

const app = express();

// request logging. dev: console | production: file
app.use(morgan('dev'));

// Custom Request Logger for Mobile Debugging
app.use((req, res, next) => {
  console.info(`📡 Incoming Request: ${req.method} ${req.url} from ${req.ip}`);
  next();
});

// parse body params and attache them to req.body
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// secure apps by setting various HTTP headers
app.use(helmet());

// enable CORS - Cross Origin Resource Sharing
app.use(cors());

// mount api v1 routes
app.use('/api/v1', routes);

module.exports = app;
