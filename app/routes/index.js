const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");


require("../../config/database")();
require("express-async-errors");
const { expressjwt: jwt } = require("express-jwt");
const { JWT_SECRET } = require("../../config/envs");


const admin_routes = require("./admin.route");




const ALLOWED_ORIGINS = new Set([
  'https://hedgex.io',
  'https://www.hedgex.io',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);

const corsOptions = {
  origin: ALLOWED_ORIGINS,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
  credentials: false,
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// console.log("corsOptions",corsOptions)

module.exports = function (server) {
  /**
   * Middlewares
   */
  server.use(morgan("common"));
  server.use(express.json());
  server.use(express.json({ limit: '20mb' }));
  server.use(express.urlencoded({ extended: true }));
  server.use(helmet());
  server.use(cors(corsOptions));
  server.options('*', cors(corsOptions));
  server.use((req, res, next) => {
    res.header('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  });
  // server.use(apiRequestLimiter);
  server.use(
    jwt({ secret: JWT_SECRET, algorithms: ["HS256"] }).unless({
      path: [
        "/api/v1/admin/send-otp/login", "/api/v1/admin/verify-otp/login","/api/v1/admin/send-otp/reset-password", "/api/v1/admin/verify-otp/reset-password", "/api/v1/admin/reset-password","/api/v1/admin/resend-otp"
      ],
    })
  );
  // server.use(async (req, res, next) => {
  //   if (req.auth && req.auth.id) {
  //     req.auth = await userModel.findById(req.auth.id).select("-password");
  //   }
  //   next();
  // });

  server.use("/api/v1/admin", admin_routes);

  server.use(async () => {
    throw new NotFoundError("route Not Found");
  });

};
