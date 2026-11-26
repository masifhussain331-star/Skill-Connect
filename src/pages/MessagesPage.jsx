import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Paperclip, Phone, Video, PhoneOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { getInitials } from '../utils/formatters';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(false);

  // WebRTC Call State
  const [callState, setCallState] = useState(null); // { type: 'audio'|'video', status: 'calling'|'incoming'|'connected', peerId, peerName, offer }
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnRef = useRef(null);
  const localStreamRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    api.get('/messages/conversations').then(({ data }) => {
      const list = data.conversations || [];
      setConversations(list);
      const targetId = searchParams.get('c');
      if (targetId) {
        const found = list.find((c) => c._id === targetId);
        if (found) setActiveConv(found);
      } else if (list.length > 0) {
        setActiveConv(list[0]);
      }
    });
  }, [searchParams]);

  useEffect(() => {
    if (!activeConv) return;
    api.get(`/messages/${activeConv._id}`).then(({ data }) => {
      setMessages(data.messages || []);
    });
  }, [activeConv?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const otherParticipant = activeConv?.participants?.find((p) => p._id !== user?._id);

  // Socket listeners for messages & WebRTC signaling
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (msg.conversation === activeConv?._id) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    const handleTyping = ({ senderId, conversationId, isTyping }) => {
      if (conversationId === activeConv?._id && senderId !== user?._id) {
        setTypingUser(isTyping);
      }
    };

    const handleIncomingCall = ({ callerId, callerName, offer, callType }) => {
      setCallState({
        type: callType,
        status: 'incoming',
        peerId: callerId,
        peerName: callerName,
        offer,
      });
    };

    const handleCallAnswered = async ({ answer }) => {
      if (peerConnRef.current) {
        await peerConnRef.current.setRemoteDescription(new RTCSessionDescription(answer));
        setCallState((prev) => (prev ? { ...prev, status: 'connected' } : null));
      }
    };

    const handleIceCandidate = async ({ candidate }) => {
      if (peerConnRef.current && candidate) {
        await peerConnRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      }
    };

    const handleCallEnded = () => {
      cleanupCall();
      toast('Call ended');
    };

    socket.on('new_message', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('incoming_call', handleIncomingCall);
    socket.on('call_answered', handleCallAnswered);
    socket.on('ice_candidate', handleIceCandidate);
    socket.on('call_ended', handleCallEnded);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('incoming_call', handleIncomingCall);
      socket.off('call_answered', handleCallAnswered);
      socket.off('ice_candidate', handleIceCandidate);
      socket.off('call_ended', handleCallEnded);
    };
  }, [socket, activeConv?._id, user?._id]);

  const cleanupCall = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peerConnRef.current?.close();
    peerConnRef.current = null;
    localStreamRef.current = null;
    setCallState(null);
  };

  const createPeerConnection = async (targetId) => {
    const { data } = await api.get('/webrtc/config');
    const pc = new RTCPeerConnection({ iceServers: data.iceServers });
    pc.onicecandidate = (e) => {
      if (e.candidate && socket) {
        socket.emit('ice_candidate', { targetId, candidate: e.candidate });
      }
    };
    pc.ontrack = (e) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = e.streams[0];
      }
    };
    peerConnRef.current = pc;
    return pc;
  };

  const startCall = async (callType) => {
    if (!otherParticipant || !socket) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = await createPeerConnection(otherParticipant._id);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      setCallState({
        type: callType,
        status: 'calling',
        peerId: otherParticipant._id,
        peerName: otherParticipant.fullName,
      });

      socket.emit('call_user', {
        recipientId: otherParticipant._id,
        offer,
        callType,
      });
    } catch {
      toast.error('Camera/microphone permission is required for calls');
    }
  };

  const acceptCall = async () => {
    if (!callState || !socket) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callState.type === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = await createPeerConnection(callState.peerId);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      await pc.setRemoteDescription(new RTCSessionDescription(callState.offer));

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit('answer_call', { callerId: callState.peerId, answer });
      setCallState((prev) => ({ ...prev, status: 'connected' }));
    } catch {
      toast.error('Could not access media devices');
      cleanupCall();
    }
  };

  const endCall = () => {
    if (callState?.peerId && socket) {
      socket.emit('end_call', { targetId: callState.peerId });
    }
    cleanupCall();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;
    const content = text.trim();
    setText('');
    if (socket && otherParticipant) {
      socket.emit('typing', {
        recipientId: otherParticipant._id,
        conversationId: activeConv._id,
        isTyping: false,
      });
    }
    await api.post(`/messages/${activeConv._id}`, { content });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeConv) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await api.post(`/messages/${activeConv._id}`, {
        content: `Shared file: ${data.filename}`,
        attachments: [data],
      });
    } catch {
      toast.error('File upload failed');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="glass-card grid h-[78vh] overflow-hidden rounded-3xl md:grid-cols-12">
        {/* Sidebar */}
        <div className="border-b border-[#272A3A] bg-[#10121A] md:col-span-4 md:border-b-0 md:border-r overflow-y-auto">
          <div className="border-b border-[#272A3A] p-4">
            <h1 className="font-display text-lg font-bold text-[#F8FAFC]">Messages</h1>
          </div>
          {conversations.length === 0 ? (
            <p className="p-6 text-xs text-[#A1A1AA]">
              No conversations yet. Visit any seller or service page to start chatting.
            </p>
          ) : (
            conversations.map((conv) => {
              const peer = conv.participants.find((p) => p._id !== user?._id);
              const isOnline = onlineUsers.has(peer?._id) || peer?.isOnline;
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setActiveConv(conv)}
                  className={`flex w-full items-center gap-3 border-b border-[#272A3A]/60 p-4 text-left transition ${
                    activeConv?._id === conv._id ? 'bg-[#1B2030]' : 'hover:bg-[#151823]'
                  }`}
                >
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-xs font-bold text-white">
                    {getInitials(peer?.fullName || 'SC')}
                    {isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#10121A] bg-emerald-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#F8FAFC]">
                      {peer?.fullName}
                    </p>
                    <p className="truncate text-xs text-[#A1A1AA]">{conv.lastMessage || 'Start chatting'}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Chat Area */}
        <div className="flex flex-col md:col-span-8">
          {!activeConv ? (
            <div className="flex flex-1 items-center justify-center text-sm text-[#A1A1AA]">
              Select a conversation to begin messaging
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#272A3A] bg-[#10121A] px-5 py-3.5">
                <div>
                  <p className="font-display text-base font-semibold text-[#F8FAFC]">
                    {otherParticipant?.fullName}
                  </p>
                  <p className="text-xs text-[#06B6D4]">
                    {typingUser
                      ? 'Typing...'
                      : onlineUsers.has(otherParticipant?._id) || otherParticipant?.isOnline
                      ? 'Online'
                      : 'Offline'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startCall('audio')}
                    title="Voice Call (WebRTC)"
                    className="rounded-xl border border-[#272A3A] bg-[#151823] p-2.5 text-[#C4B5FD] hover:border-[#8B5CF6]"
                  >
                    <Phone className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startCall('video')}
                    title="Video Call (WebRTC)"
                    className="rounded-xl border border-[#272A3A] bg-[#151823] p-2.5 text-[#06B6D4] hover:border-[#06B6D4]"
                  >
                    <Video className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Active WebRTC Call Banner */}
              {callState && (
                <div className="border-b border-[#8B5CF6]/40 bg-[#1B2030] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#F8FAFC]">
                      {callState.type === 'video' ? 'Video' : 'Voice'} Call — {callState.peerName} (
                      {callState.status})
                    </p>
                    <div className="flex gap-2">
                      {callState.status === 'incoming' && (
                        <button
                          type="button"
                          onClick={acceptCall}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Accept
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={endCall}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <PhoneOff className="h-3.5 w-3.5" /> End
                      </button>
                    </div>
                  </div>
                  {callState.type === 'video' && (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <video ref={localVideoRef} autoPlay muted playsInline className="h-32 w-full rounded-xl bg-black object-cover" />
                      <video ref={remoteVideoRef} autoPlay playsInline className="h-32 w-full rounded-xl bg-black object-cover" />
                    </div>
                  )}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {messages.map((msg) => {
                  const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                  return (
                    <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white'
                            : 'border border-[#272A3A] bg-[#151823] text-[#F8FAFC]'
                        }`}
                      >
                        <p>{msg.content}</p>
                        {msg.attachments?.map((att, i) => (
                          <a
                            key={i}
                            href={att.url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 block text-xs underline"
                          >
                            {att.filename}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-[#272A3A] bg-[#10121A] p-3">
                <label className="cursor-pointer rounded-xl border border-[#272A3A] bg-[#151823] p-2.5 text-[#A1A1AA] hover:text-[#F8FAFC]">
                  <Paperclip className="h-4 w-4" />
                  <input type="file" className="hidden" onChange={handleFileUpload} />
                </label>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (socket && otherParticipant) {
                      socket.emit('typing', {
                        recipientId: otherParticipant._id,
                        conversationId: activeConv._id,
                        isTyping: Boolean(e.target.value),
                      });
                    }
                  }}
                  placeholder="Write a message..."
                  className="flex-1 rounded-xl border border-[#272A3A] bg-[#08090D] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#8B5CF6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#8B5CF6] p-2.5 text-white hover:bg-[#7C3AED]"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
