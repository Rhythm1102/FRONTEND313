import jwt from "jsonwebtoken";

function authenticateToken(req, res, next) {

    // Get Authorization header
    const authHeader = req.headers.authorization;

    // Check whether token exists
    if (!authHeader) {

        return res.status(401).json({
            success: false,
            message: "Access denied. No token provided."
        });

    }

    // Extract token from Bearer format
    const token = authHeader.split(" ")[1];

    if (!token) {

        return res.status(401).json({
            success: false,
            message: "Access denied. Invalid token format."
        });

    }

    try {

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach decoded user information to request
        req.user = decoded;

        // Continue to next middleware or route
        next();

    } catch (error) {

        return res.status(403).json({
            success: false,
            message: "Invalid or expired token."
        });

    }

}

export default authenticateToken;