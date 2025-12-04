const log4js = require('log4js');
const server = require('./app/server');
const { PORT } = require('./config/envs');
const logConfig = require('./config/logConfig');
const { catchingUnhandledError } = require('./app/utils/unhandledError');



log4js.configure(logConfig);
server.listen(PORT, async () => {
  catchingUnhandledError();
  log4js.getLogger('Server').debug(`Server started on port ${PORT}`);
});
