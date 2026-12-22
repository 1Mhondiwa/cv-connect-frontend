import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui';
import { getSocket, holdOpen } from '../../lib/realtime';
import { createVideoCall } from './videoCall';
import './VideoCall.css';

const CAMERA_OPTIONS = [
  { video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: true },
  { video: true, audio: true },
  { video: false, audio: true },
];

const openCamera = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Your browser does not support camera access. Please use a recent version of Chrome, Firefox, Safari or Edge.');
  }
  let lastError;
  for (const options of CAMERA_OPTIONS) {
    try {
      return await navigator.mediaDevices.getUserMedia(options);
    } catch (error) {
      if (error.name === 'NotAllowedError') throw error;
      lastError = error;
    }
  }
  throw lastError;
};

const explain = (error) => {
  switch (error.name) {
    case 'NotAllowedError':
      return 'Camera and microphone access was denied.\nAllow access from the icon in your browser\'s address bar, then try again.';
    case 'NotFoundError':
      return 'No camera or microphone was found. Connect one and try again.';
    case 'NotReadableError':
      return 'Your camera or microphone is being used by another application. Close it and try again.';
    default:
      return error.message || 'The call could not start. Please try again.';
  }
};

const formatDuration = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':');

// Statuses after which this window has nothing more to do.
const FINISHED = {
  ended: 'The interview has ended',
  replaced: 'You joined this call from another tab or device',
};

const VideoCall = ({ onClose, onEnd, interview, userType }) => {
  const [status, setStatus] = useState('preparing');
  const [error, setError] = useState('');
  const [remoteStream, setRemoteStream] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [screenTrack, setScreenTrack] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const callRef = useRef(null);

  const interviewId = interview.interview_id;
  const other = userType === 'associate' ? 'freelancer' : 'company';
  const isConnected = status === 'connected';
  const finished = FINISHED[status];

  useEffect(() => {
    let cancelled = false;
    let stream;
    const letGo = holdOpen();
    setStatus('preparing');
    setError('');

    const begin = async () => {
      try {
        stream = await openCamera();
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        setLocalStream(stream);
        setIsVideoOn(stream.getVideoTracks().length > 0);
        callRef.current = createVideoCall({
          socket: getSocket(),
          interviewId,
          stream,
          onRemoteStream: setRemoteStream,
          onStatus: (next, message) => {
            setStatus(next);
            if (next === 'refused') setError(message);
          },
        });
        callRef.current.start();
      } catch (failure) {
        if (!cancelled) setError(explain(failure));
      }
    };
    begin();

    return () => {
      cancelled = true;
      letGo();
      callRef.current?.close();
      callRef.current = null;
      stream?.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
      setRemoteStream(null);
      setIsMuted(false);
    };
  }, [interviewId, attempt]);

  // Release the camera as soon as the call is over, even if this window stays open
  useEffect(() => {
    if (finished) localStream?.getTracks().forEach((track) => track.stop());
  }, [finished, localStream]);

  useEffect(() => () => screenTrack?.stop(), [screenTrack]);

  useEffect(() => {
    if (!isConnected) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [isConnected]);

  const showStream = useCallback((stream) => (element) => {
    if (element && element.srcObject !== stream) element.srcObject = stream;
  }, []);

  const toggleTrack = (kind, setState) => {
    const track = localStream?.getTracks().find((item) => item.kind === kind);
    if (!track) return;
    track.enabled = !track.enabled;
    setState(track.enabled);
  };

  const stopSharing = async () => {
    await callRef.current?.setVideoTrack(localStream?.getVideoTracks()[0] || null);
    setScreenTrack(null);
  };

  const toggleScreenShare = async () => {
    if (screenTrack) {
      await stopSharing();
      return;
    }
    try {
      const [track] = (await navigator.mediaDevices.getDisplayMedia({ video: true })).getVideoTracks();
      // The browser's own "Stop sharing" button
      track.onended = stopSharing;
      await callRef.current?.setVideoTrack(track);
      setScreenTrack(track);
    } catch (failure) {
      // Closing the picker is a choice, not a failure
      if (failure.name !== 'NotAllowedError') console.error('Screen sharing failed:', failure);
    }
  };

  const endForEveryone = () => {
    callRef.current?.endForEveryone();
    onEnd(interview);
  };

  const waiting = {
    preparing: 'Starting your camera…',
    connecting: `Connecting to the ${other}…`,
    reconnecting: 'The connection dropped. Reconnecting…',
  }[status];
  const canShare = Boolean(navigator.mediaDevices?.getDisplayMedia);

  return (
    <div className="call" role="dialog" aria-modal="true" aria-label="Video interview">
      <div className="call__bar">
        <h5>
          <i className="bi bi-camera-video me-2"></i>
          {interview.request_title}
        </h5>
        <div className="d-flex align-items-center gap-3">
          {(isConnected || seconds > 0) && <span className="badge bg-success">{formatDuration(seconds)}</span>}
          <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={onClose}></button>
        </div>
      </div>

      <div className="call__stage">
        {remoteStream && !finished && (
          <video ref={showStream(remoteStream)} className="call__remote" autoPlay playsInline aria-label={`Video from the ${other}`} />
        )}

        {error ? (
          <div className="call__message" role="alert">
            <i className="bi bi-exclamation-triangle fs-2 text-warning"></i>
            <p>{error}</p>
            <Button variant="quiet" size="sm" onClick={() => setAttempt((value) => value + 1)}>Try again</Button>
          </div>
        ) : finished ? (
          <div className="call__message" role="status">
            <h5>{finished}</h5>
            <Button variant="quiet" size="sm" onClick={onClose}>Close</Button>
          </div>
        ) : !isConnected && (
          <div className="call__message" role="status">
            {!remoteStream && <h5>Waiting for {other}</h5>}
            <p>{waiting || 'The interview starts as soon as they join.'}</p>
          </div>
        )}

        {isConnected && <span className="call__name text-capitalize">{other}</span>}

        {!finished && !error && (
          <div className={`call__self ${screenTrack ? '' : 'call__self--mirror'}`}>
            <video ref={showStream(localStream)} autoPlay playsInline muted aria-label="Your video" />
            <span>{screenTrack ? 'You are sharing your screen' : 'You'}</span>
          </div>
        )}
      </div>

      <div className="call__controls">
        <button type="button" className={isMuted ? 'is-off' : ''} disabled={!localStream || Boolean(finished)}
          onClick={() => toggleTrack('audio', (on) => setIsMuted(!on))} title={isMuted ? 'Unmute' : 'Mute'} aria-label={isMuted ? 'Unmute' : 'Mute'}>
          <i aria-hidden="true" className={`bi ${isMuted ? 'bi-mic-mute' : 'bi-mic'}`}></i>
        </button>
        <button type="button" className={isVideoOn ? '' : 'is-off'} disabled={!localStream?.getVideoTracks().length || Boolean(finished)}
          onClick={() => toggleTrack('video', setIsVideoOn)} title={isVideoOn ? 'Turn off camera' : 'Turn on camera'} aria-label={isVideoOn ? 'Turn off camera' : 'Turn on camera'}>
          <i aria-hidden="true" className={`bi ${isVideoOn ? 'bi-camera-video' : 'bi-camera-video-off'}`}></i>
        </button>
        {canShare && (
          <button type="button" className={screenTrack ? 'is-off' : ''} disabled={!localStream || Boolean(finished)}
            onClick={toggleScreenShare} title={screenTrack ? 'Stop sharing' : 'Share screen'} aria-label={screenTrack ? 'Stop sharing' : 'Share screen'}>
            <i className="bi bi-laptop" aria-hidden="true"></i>
          </button>
        )}
        {userType === 'associate' ? (
          <button type="button" className="is-danger" onClick={endForEveryone} title="End interview for everyone" aria-label="End interview for everyone">
            <i className="bi bi-telephone-x"></i>
          </button>
        ) : (
          <button type="button" className="is-danger" onClick={onClose} title="Leave interview" aria-label="Leave interview">
            <i className="bi bi-box-arrow-right"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default VideoCall;
