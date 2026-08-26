import express from "express";
import { body, validationResult } from "express-validator";
import { getSession, createSession, leaveSession,endSession, joinSession, listSession } from "../controllers/sessionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Validation Middleware
const handleValidationError = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  next();
};


router.use(protect)
// POST /api/auth/register





// GET /api/session/list
router.get('/list', listSession)


//POST /api/session/create
router.post('/create', createSession)


//POST /api/session/join
router.post(
  "/join",
  [
    body("roomId")
      .trim()
      .notEmpty()
      .withMessage("Room id required"),

  ],
  handleValidationError,
  joinSession
);


// GET /api/session/:roomId
router.get('/:roomId', getSession)


//POST /api/session/end
router.post('/end{/:sessionId}', endSession)


// POST /api/session/leave
router.post(
  "/leave",
  [
    body("roomId")
      .trim()
      .notEmpty()
      .withMessage("Room id required"),

  ],
  handleValidationError,
  leaveSession
);


export default router;