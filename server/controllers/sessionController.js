import Session from "../models/Session.js";
import User from "../models/User.js";

// Helper function to deduplicate participants by unique userId
const getUniqueParticipants = (participantsList) => {
  if (!Array.isArray(participantsList)) return [];
  const seen = new Set();
  const result = [];
  for (const p of participantsList) {
    const id = (p?.userId || p?._id || p?.id)?.toString();
    if (id && !seen.has(id)) {
      seen.add(id);
      result.push(p);
    }
  }
  return result;
};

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

    const result = sessions.map((s) => {
      const uniqueParticipants = getUniqueParticipants(s.participants);
      return {
        id: s._id,
        roomId: s.roomId,
        hostName: s.hostName,
        status: s.status,
        participantCount: uniqueParticipants.length,
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        isHost: s.host.toString() === userId.toString(),
      };
    });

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

    // Clean up any duplicates in existing DB array
    let uniqueParticipants = getUniqueParticipants(session.participants);

    // Check if user already joined session
    const alreadyJoined = uniqueParticipants.some(
      (p) => (p.userId || p._id || p.id)?.toString() === userId.toString()
    );

    if (alreadyJoined) {
      if (uniqueParticipants.length !== session.participants.length) {
        session.participants = uniqueParticipants;
        await session.save();
      }

      return res.json({
        success: true,
        data: {
          session: {
            id: session._id,
            roomId: session.roomId,
            hostName: session.hostName,
            status: session.status,
            participantCount: uniqueParticipants.length,
            isHost: session.host.toString() === userId.toString(),
            participants: uniqueParticipants,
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

    uniqueParticipants.push({
      userId: userId,
      username: user.name,
    });

    session.participants = uniqueParticipants;
    await session.save();

    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          hostName: session.hostName,
          status: session.status,
          participantCount: uniqueParticipants.length,
          isHost: session.host.toString() === userId.toString(),
          participants: uniqueParticipants,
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

    const uniqueParticipants = getUniqueParticipants(session.participants);
    if (uniqueParticipants.length !== session.participants.length) {
      session.participants = uniqueParticipants;
      await session.save();
    }

    const isParticipant = uniqueParticipants.some(
      (p) => (p.userId || p._id || p.id)?.toString() === userId.toString()
    );

    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          roomId: session.roomId,
          hostName: session.hostName,
          status: session.status,
          participantCount: uniqueParticipants.length,
          isHost: session.host.toString() === userId.toString(),
          isParticipant,
          participants: uniqueParticipants,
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
    if (sessionId && sessionId !== 'undefined') {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(sessionId);
      session = await Session.findOne({
        $or: [
          ...(isObjectId ? [{ _id: sessionId }] : []),
          { roomId: sessionId },
        ],
      });
    }

    if (!session) {
      session = await Session.findOne({
        host: userId,
        status: "active",
      }).sort({ createdAt: -1 });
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
        (p) => (p.userId || p._id || p.id)?.toString() !== userId.toString()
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
