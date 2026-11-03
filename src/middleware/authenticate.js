export function authenticate(req, res, next) {
  const apiKey = req.headers.authorization;

  if (!apiKey || apiKey !== `Bearer ${process.env.GATEWAY_API_KEY}`) {
    return res.status(401).json({
      error: "Unauthorised",
      message: "A valid API key is required"
    });
  }

  next();
}
