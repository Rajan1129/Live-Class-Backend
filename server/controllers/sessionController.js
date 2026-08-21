import Session from "../models/Session.js";
import User from "../models/User.js";

export const listSession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { status } = req.query;

    const statusFilter = status && status !== "all" ? { status } : {};

    const sessions = await Session.find({
      $and: [
        statusFilter,
        {
          $or: [{ host: userId }, { "participants.userId": userId }],
        },
      ],
    }).sort({ createdAt: -1 });

    const result = sessions.map((s) => ({
      id: s._id,
      roomId: s.roomId,
      hostName: s.hostName,
      status: s.status,
      participantCount: Array.isArray(s.participants) ? s.participants.length : 0,
      startedAt: s.startedAt,
      endedAt: s.endedAt,
      isHost: s.host.toString() === userId.toString(),
    }));

    res.json({
      success: true,
      data: {
        sessions: result,
        session: result,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createSession = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // generate unique room ID
    let roomId;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      roomId = Session.generateRoomId();
      const exists = await Session.roomIdExists(roomId);
      if (!exists) break;
      attempts++;
    } while (attempts < maxAttempts);

    if (attempts >= maxAttempts) {
      return res.status(500).json({
        success: false,
        error: "Failed to generate unique room ID. Please try again",
      });
    }

    const session = await Session.create({
      roomId,
      host: userId,
      hostName: user.name,
      participants: [
        {
          userId: userId,
          username: user.name,
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          hostName: session.hostName,
          status: session.status,
          participantCount: session.participants.length,
          startedAt: session.startedAt,
          participants: session.participants,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const joinSession = async (req, res, next) => {
  try {
    const { roomId } = req.body;
    const userId = req.user.userId;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        error: "Room ID is required",
      });
    }

    const session = await Session.findOne({ roomId });
    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found. Please check the room ID",
      });
    }

    if (session.status !== "active") {
      return res.status(400).json({
        success: false,
        error: "Session has ended",
      });
    }

    // check if user already joined session
    const alreadyJoined =
      Array.isArray(session.participants) &&
      session.participants.some(
        (p) => p.userId.toString() === userId.toString()
      );

    if (alreadyJoined) {
      return res.json({
        success: true,
        data: {
          session: {
            id: session._id,
            roomId: session.roomId,
            hostName: session.hostName,
            status: session.status,
            participantCount: session.participants.length,
            isHost: session.host.toString() === userId.toString(),
            participants: session.participants,
          },
        },
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    session.participants.push({
      userId: userId,
      username: user.name,
    });

    await session.save();
    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          hostName: session.hostName,
          status: session.status,
          participantCount: session.participants.length,
          isHost: session.host.toString() === userId.toString(),
          participants: session.participants,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (req, res, next) => {
  try {
    const roomId = req.params.roomId || req.body?.roomId;
    const userId = req.user.userId;

    const session = await Session.findOne({ roomId });
    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found. Please check the room ID",
      });
    }

    const isParticipant =
      Array.isArray(session.participants) &&
      session.participants.some(
        (p) => p.userId.toString() === userId.toString()
      );

    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          hostName: session.hostName,
          status: session.status,
          participantCount: session.participants ? session.participants.length : 0,
          isHost: session.host.toString() === userId.toString(),
          isParticipant,
          participants: session.participants,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const endSession = async (req, res, next) => {
  try {
    const sessionId = req.params.sessionId || req.body?.sessionId || req.body?.roomId;
    const userId = req.user.userId;

    let session;
    if (sessionId) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(sessionId);
      session = await Session.findOne({
        $or: [
          ...(isObjectId ? [{ _id: sessionId }] : []),
          { roomId: sessionId },
        ],
      });
    }

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found.",
      });
    }

    // verify user is the host
    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: "Only the host can end the session.",
      });
    }

    // check if already ended
    if (session.status === "ended") {
      return res.status(400).json({
        success: false,
        error: "Session already ended.",
      });
    }

    session.status = "ended";
    session.endedAt = new Date();
    await session.save();

    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          status: session.status,
          endedAt: session.endedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const leaveSession = async (req, res, next) => {
  try {
    const { roomId } = req.body;
    const userId = req.user.userId;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        error: "Room ID is required",
      });
    }

    const session = await Session.findOne({ roomId });
    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found.",
      });
    }

    if (Array.isArray(session.participants)) {
      session.participants = session.participants.filter(
        (p) => p.userId.toString() !== userId.toString()
      );
      await session.save();
    }

    res.json({
      success: true,
      data: {
        message: "Left session successfully",
      },
    });
  } catch (error) {
    next(error);
  }
};
