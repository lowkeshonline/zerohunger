import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const isAuth = (req: Request, res: Response, next: NextFunction) => {
  const headerToken = req.headers.authorization;

  if (!headerToken) {
    const error = new Error("Missing Auth token");
    (error as any).statusCode = 400;

    return next(error);
  }

  const headerAuthArray = headerToken.split(" ");
  const jwttoken = headerAuthArray[1];

  if (!jwttoken) {
    const error = new Error("Invalid Auth token");
    (error as any).statusCode = 401;

    return next(error);
  }

  try {
    const decodedToken = jwt.verify(jwttoken, process.env.JWT_SECRET as string);

    res.locals.user = decodedToken;
    next();
  } catch (err) {
    const error = new Error("Incorrect or Expired token");
    (error as any).statusCode = 401;

    next(error);
  }
};
