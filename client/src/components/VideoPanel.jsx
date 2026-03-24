import React, { useEffect, useRef, useState, useCallback } from 'react';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';

const ICE_SERVERS = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };

export default function VideoPanel({ roomId }) {
  const { socket, roomUsers } = useRoomStore();
  const user = useAuthStore((s) => s.user);
  const localVideoRef = useRef(null);
  const [localStream, setLocalStream] = useState(null);
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [mediaError, setMediaError] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const peerConnections = useRef(new Map());

  const getMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      setMediaError(null);
      return stream;
    } catch (err) {
      console.warn('Media access denied:', err);
      setMediaError(err.name === 'NotAllowedError' ? 'Camera/mic access denied. Please allow permissions in your browser.' : 'Could not access camera/microphone.');
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        setLocalStream(audioStream);
        setVideoOn(false);
        setMediaError('Camera unavailable. Audio only mode.');
        return audioStream;
      } catch {
        setMediaError('No camera or microphone detected.');
        return null;
      }
    }
  }, []);

  // Init media on mount
  useEffect(() => {
    let stream;
    getMedia().then(s => stream = s);
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      peerConnections.current.forEach(pc => pc.close());
    };
  }, []);

  // KEY FIX: Sync srcObject to the video element whenever localStream changes
  // This is needed because localStream is set asynchronously, and the video element
  // may not be mounted yet when getMedia() completes
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, videoOn]);

  useEffect(() => {
    if (!socket || !localStream) return;

    const createPeer = async (targetSocketId, isInitiator) => {
      if (peerConnections.current.has(targetSocketId)) return;
      const pc = new RTCPeerConnection(ICE_SERVERS);
      peerConnections.current.set(targetSocketId, pc);
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
      pc.onicecandidate = (e) => {
        if (e.candidate) socket.emit('ice-candidate', { roomId, candidate: e.candidate, to: targetSocketId });
      };
      pc.ontrack = (e) => {
        setRemoteStreams(prev => new Map(prev).set(targetSocketId, e.streams[0]));
      };
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
          pc.close();
          peerConnections.current.delete(targetSocketId);
          setRemoteStreams(prev => { const m = new Map(prev); m.delete(targetSocketId); return m; });
        }
      };
      if (isInitiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc-offer', { roomId, offer, to: targetSocketId });
      }
    };

    socket.on('user-joined', ({ socketId }) => createPeer(socketId, true));
    socket.on('webrtc-offer', async ({ offer, from }) => {
      await createPeer(from, false);
      const pc = peerConnections.current.get(from);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc-answer', { roomId, answer, to: from });
      }
    });
    socket.on('webrtc-answer', async ({ answer, from }) => {
      const pc = peerConnections.current.get(from);
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });
    socket.on('ice-candidate', async ({ candidate, from }) => {
      const pc = peerConnections.current.get(from);
      if (pc) { try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch {} }
    });
    socket.on('user-left', ({ socketId }) => {
      const pc = peerConnections.current.get(socketId);
      if (pc) pc.close();
      peerConnections.current.delete(socketId);
      setRemoteStreams(prev => { const m = new Map(prev); m.delete(socketId); return m; });
    });
    socket.on('force-mute', () => {
      if (localStream) {
        localStream.getAudioTracks().forEach(t => t.enabled = false);
        setAudioOn(false);
      }
    });
    roomUsers.forEach(u => {
      if (u.socketId !== socket.id) createPeer(u.socketId, true);
    });

    return () => {
      socket.off('user-joined');
      socket.off('webrtc-offer');
      socket.off('webrtc-answer');
      socket.off('ice-candidate');
      socket.off('user-left');
      socket.off('force-mute');
    };
  }, [socket, localStream, roomId]);

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(t => t.enabled = !t.enabled);
      setVideoOn(v => !v);
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(t => t.enabled = !t.enabled);
      setAudioOn(a => !a);
    }
  };

  const s = {
    wrapper: { height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' },
    grid: { flex: 1, display: 'grid', gridTemplateColumns: remoteStreams.size > 0 ? '1fr 1fr' : '1fr', gap: 6, padding: 6, overflow: 'hidden' },
    videoTile: { position: 'relative', background: 'var(--bg-tertiary)', borderRadius: 12, overflow: 'hidden', minHeight: 120 },
    video: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
    avatarBox: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    avatar: { width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #1a73e8, #4285f4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: '#fff' },
    nameTag: { position: 'absolute', bottom: 8, left: 8, padding: '3px 10px', background: 'rgba(0,0,0,0.6)', borderRadius: 6, fontSize: '0.75rem', color: '#fff', fontWeight: 500, backdropFilter: 'blur(4px)' },
    controls: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 12px', borderTop: '1px solid var(--border-primary)' },
    btn: (active) => ({
      width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 0.2s',
      background: active ? 'var(--bg-tertiary)' : 'rgba(234,67,53,0.15)',
      color: active ? 'var(--text-primary)' : '#ea4335',
    }),
    errorBar: { padding: '6px 12px', background: 'var(--yellow-soft)', color: 'var(--yellow)', fontSize: '0.75rem', textAlign: 'center' },
  };

  return (
    <div style={s.wrapper}>
      {mediaError && <div style={s.errorBar}>{mediaError}</div>}
      <div style={s.grid}>
        {/* Local Video */}
        <div style={s.videoTile}>
          {videoOn && localStream ? (
            <video ref={localVideoRef} autoPlay playsInline muted style={s.video} />
          ) : (
            <div style={s.avatarBox}>
              <div style={s.avatar}>{user?.name?.charAt(0)?.toUpperCase()}</div>
            </div>
          )}
          <div style={s.nameTag}>You</div>
        </div>

        {/* Remote Videos */}
        {Array.from(remoteStreams.entries()).map(([sid, stream]) => {
          const remoteUser = roomUsers.find(u => u.socketId === sid);
          return (
            <div key={sid} style={s.videoTile}>
              <RemoteVideo stream={stream} />
              <div style={s.nameTag}>{remoteUser?.userName || 'Participant'}</div>
            </div>
          );
        })}
      </div>

      <div style={s.controls}>
        <button onClick={toggleVideo} style={s.btn(videoOn)} title={videoOn ? 'Turn off camera' : 'Turn on camera'}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {videoOn ? (
              <>
                <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </>
            ) : (
              <>
                <path d="M16.5 7.5L23 4v16l-6.5-3.5" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                <line x1="1" y1="1" x2="23" y2="23" stroke="#ea4335" strokeWidth="2" />
              </>
            )}
          </svg>
        </button>
        <button onClick={toggleAudio} style={s.btn(audioOn)} title={audioOn ? 'Mute mic' : 'Unmute mic'}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
            <path d="M19 10v2a7 7 0 01-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
            {!audioOn && <line x1="1" y1="1" x2="23" y2="23" stroke="#ea4335" strokeWidth="2" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

function RemoteVideo({ stream }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && stream) ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
}
