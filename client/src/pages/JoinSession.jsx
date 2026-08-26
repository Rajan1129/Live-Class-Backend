import React, { useEffect, useState, useRef } from 'react'
import { useSession } from '../context/sessionContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useZego } from '../hooks/useZego'
import { API_ENDPOINTS, ROUTES, APP_CONFIG } from '../utils/constants'
import api from '../services/api'
import SessionHeader from '../components/session/SessionHeader'
import JoinForm from '../components/session/JoinForm'
import VideoContainer from '../components/session/VideoContainer'
import ParticipantsList from '../components/session/ParticipantsList'
import SessionInfoCard from '../components/session/SessionInfoCard'
import { toast } from 'react-hot-toast'

const JoinSession = () => {
  const [roomId, setRoomId] = useState('')
  const [localError, setLocalError] = useState('')
  const [sessionJoined, setSessionJoined] = useState(false)
  const [sessionInfo, setSessionInfo] = useState(null)
  const [copied, setCopied] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const ZegoJoinedRef = useRef(false)
  const isHostRef = useRef(false)

  const { joinSession, getSession, loading, error } = useSession()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const {
    isJoined,
    userHasJoined,
    error: zegoError,
    loading: zegoLoading,
    containerRef,
    joinZegoRoom,
    leaveZegoRoom,
    turnOffParticipantMic,
    turnOffParticipantCamera,
    participantStatuses,
  } = useZego()

  const copyToClipboard = async (text) => {
    try {
      if (!text) return false
      await navigator.clipboard.writeText(text)
      return true
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
      return false
    }
  }

  const handleCopyRoomId = async () => {
    if (!roomId) return
    const success = await copyToClipboard(roomId)
    if (success) {
      setCopied(true)
      toast.success('Room ID copied!')
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Failed to copy Room ID')
    }
  }

  const getShareableLink = () => {
    const baseURL = window.location.origin
    return `${baseURL}${ROUTES.JOIN}?roomId=${roomId}`
  }

  const handleCopyLink = async () => {
    const link = getShareableLink()
    const success = await copyToClipboard(link)
    if (success) {
      setCopied(true)
      toast.success('Link copied!')
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Failed to copy link')
    }
  }

  const handleFullScreen = () => {
    const videoContainer = containerRef.current
    if (!videoContainer) return

    if (document.fullscreenElement) {
      document.exitFullscreen?.()
    } else {
      videoContainer.requestFullscreen?.().catch((err) => {
        console.error('Fullscreen error:', err)
      })
    }
  }

  // Check if room id exists in URL PARAMS
  useEffect(() => {
    const urlRoomId = searchParams.get('roomId')
    if (urlRoomId) {
      setRoomId(urlRoomId)
    }
  }, [searchParams])

  // Synchronize isHost ref without triggering Zego re-joins
  useEffect(() => {
    if (sessionInfo?.isHost) {
      isHostRef.current = true
    }
  }, [sessionInfo?.isHost])

  // Handle input change
  const handleChange = (e) => {
    setRoomId(e.target.value.toUpperCase().trim())
    setLocalError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')

    if (!roomId) {
      setLocalError('Please enter a room Id')
      return
    }

    if (isSubmitting || loading) return

    setIsSubmitting(true)
    try {
      const result = await joinSession(roomId)

      if (result.success) {
        setSessionInfo(result.session)
        isHostRef.current = Boolean(result.session?.isHost)
        setSessionJoined(true)

        if (result.session?.isHost) {
          navigate(`${ROUTES.HOST}?roomId=${roomId}`)
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Join Zego room once after session is joined
  useEffect(() => {
    if (!sessionJoined || !roomId || ZegoJoinedRef.current) {
      return
    }

    let isMounted = true
    let retryTimeout = null

    const joinZego = async () => {
      if (containerRef.current && isMounted && !ZegoJoinedRef.current) {
        ZegoJoinedRef.current = true
        const zegoResult = await joinZegoRoom(roomId, isHostRef.current)

        if (!isMounted) return

        if (!zegoResult.success) {
          console.error('Failed to join ZEGO room:', zegoResult.error)
          ZegoJoinedRef.current = false
        }
      } else if (isMounted && !ZegoJoinedRef.current) {
        retryTimeout = setTimeout(joinZego, 200)
      }
    }

    joinZego()

    return () => {
      isMounted = false
      if (retryTimeout) clearTimeout(retryTimeout)
      if (ZegoJoinedRef.current) {
        leaveZegoRoom()
        ZegoJoinedRef.current = false
      }
    }
  }, [sessionJoined, roomId, joinZegoRoom, leaveZegoRoom])

  // Polling session info to stay up-to-date with participants & status
  useEffect(() => {
    if (!sessionJoined || !roomId) return
    const interval = setInterval(async () => {
      const res = await getSession(roomId)
      if (res.success) {
        setSessionInfo(res.session)
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [sessionJoined, roomId, getSession])

  const handleLeave = async () => {
    if (ZegoJoinedRef.current) {
      await leaveZegoRoom()
      ZegoJoinedRef.current = false
    }

    if (sessionJoined) {
      await api.post(API_ENDPOINTS.SESSION.LEAVE, { roomId })
    }

    navigate(ROUTES.DASHBOARD)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <SessionHeader
        title={APP_CONFIG.SESSION_CONTENT.HEADER.JOINING_TITLE}
        roomId={sessionJoined ? roomId : ''}
        onBack={() => navigate(ROUTES.DASHBOARD)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!sessionJoined ? (
          <JoinForm
            roomId={roomId}
            error={error || localError}
            loading={loading || isSubmitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT */}
            <div className="lg:col-span-2 space-y-6">
              {sessionInfo && (
                <SessionInfoCard
                  roomId={roomId}
                  shareableLink={getShareableLink()}
                  status={sessionInfo.status}
                  participantCount={sessionInfo.participantCount}
                  copied={copied}
                  onCopyRoomId={handleCopyRoomId}
                  onCopyLink={handleCopyLink}
                />
              )}

              <VideoContainer
                containerRef={containerRef}
                isJoined={isJoined}
                userHasJoined={userHasJoined}
                zegoError={zegoError}
                zegoLoading={zegoLoading}
                onFullscreen={handleFullScreen}
                onLeave={handleLeave}
                leaveButtonText={
                  sessionInfo?.isHost
                    ? APP_CONFIG.SESSION_CONTENT.VIDEO.END_BUTTON
                    : APP_CONFIG.SESSION_CONTENT.VIDEO.LEAVE_BUTTON
                }
              />
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-1">
              {sessionInfo && (
                <ParticipantsList
                  participants={sessionInfo.participants || []}
                  hostName={sessionInfo.hostName}
                  isHost={sessionInfo.isHost}
                  onTurnOffMic={turnOffParticipantMic}
                  onTurnOffCamera={turnOffParticipantCamera}
                  participantStatuses={participantStatuses}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default JoinSession
