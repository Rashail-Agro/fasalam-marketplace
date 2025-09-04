import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, X, Play, Pause, AlertCircle } from 'lucide-react';
import { chatbotService, chatLimit } from '../services/chatbot';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from './LoginModal';
import introductionAudio from '../assets/audio/introduction-audio.mp3';

export default function FasalamAIPromotion() {
  const { isAuthenticated, user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [remaining, setRemaining] = useState(999);
  const [voiceRemaining, setVoiceRemaining] = useState(999);
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [currentAudio, setCurrentAudio] = useState(null);
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  // AI Audio playback states
  const [isPlayingAiAudio, setIsPlayingAiAudio] = useState(false);
  const [currentAiAudioId, setCurrentAiAudioId] = useState(null);
  const [pendingAiAutoplayId, setPendingAiAutoplayId] = useState(null);

  // Input mode states
  const [inputMode, setInputMode] = useState('voice'); // 'text' or 'voice'

  const messagesEndRef = useRef(null);
  const audioRef = useRef(null);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatMessageText = (text) => {
    if (!text) return "";

    let formattedText = text.trim();

    // Escape accidental raw HTML from AI
    formattedText = formattedText.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // --- HEADERS ---
    formattedText = formattedText.replace(/^######\s+(.*?)$/gm, '<h6 class="text-sm font-bold mt-2 mb-1">$1</h6>');
    formattedText = formattedText.replace(/^#####\s+(.*?)$/gm, '<h5 class="text-base font-bold mt-2 mb-1">$1</h5>');
    formattedText = formattedText.replace(/^####\s+(.*?)$/gm, '<h4 class="text-base font-bold mt-3 mb-2">$1</h4>');
    formattedText = formattedText.replace(/^###\s+(.*?)$/gm, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>');
    formattedText = formattedText.replace(/^##\s+(.*?)$/gm, '<h2 class="text-xl font-bold mt-5 mb-3">$1</h2>');
    formattedText = formattedText.replace(/^#\s+(.*?)$/gm, '<h1 class="text-2xl font-bold mt-6 mb-4">$1</h1>');

    // --- BOLD & ITALICS ---
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedText = formattedText.replace(/__(.*?)__/g, '<strong>$1</strong>');
    formattedText = formattedText.replace(/(?<!\*)\*(.*?)\*(?!\*)/g, '<em>$1</em>');
    formattedText = formattedText.replace(/_(.*?)_/g, '<em>$1</em>');

    // --- LINKS ---
    formattedText = formattedText.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener" class="text-blue-600 underline">$1</a>');

    // --- INLINE CODE ---
    formattedText = formattedText.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">$1</code>');

    // --- MULTILINE CODE BLOCKS ---
    formattedText = formattedText.replace(/```(\w+)?\n([\s\S]*?)```/g,
      (match, lang, code) =>
        `<pre class="bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto text-sm font-mono"><code class="language-${lang || 'plaintext'}">${code.trim()}</code></pre>`
    );

    // --- BLOCKQUOTES ---
    formattedText = formattedText.replace(/^>\s+(.*?)$/gm, '<blockquote class="border-l-4 border-gray-300 pl-4 italic text-gray-700 my-2">$1</blockquote>');

    // --- BULLET & NUMBERED LISTS ---
    // Numbered
    formattedText = formattedText.replace(/^\d+\.\s+(.*?)$/gm, '<li class="list-decimal ml-6">$1</li>');
    // Bullets (- or *)
    formattedText = formattedText.replace(/^[-*]\s+(.*?)$/gm, '<li class="list-disc ml-6">$1</li>');
    // Wrap consecutive <li> in proper lists
    formattedText = formattedText.replace(/(<li class="list-decimal.*?<\/li>)+/gs, match => `<ol class="list-decimal ml-4 space-y-1">${match}</ol>`);
    formattedText = formattedText.replace(/(<li class="list-disc.*?<\/li>)+/gs, match => `<ul class="list-disc ml-4 space-y-1">${match}</ul>`);

    // --- TABLES (robust Markdown table parsing) ---
    formattedText = formattedText.replace(/(^|\n)(\|.+\|)\s*\n(\|[ :\-\|]+\|)\s*\n((?:\|.+\|\s*(?:\n|$))+)/g,
      (match, _prefix, header, _divider, body) => {
        const headers = header
          .split('|')
          .filter((h) => h.trim().length > 0)
          .map((h) => `<th class="border px-2 py-1 bg-gray-100">${h.trim()}</th>`)
          .join("");
        const rows = body
          .trim()
          .split("\n")
          .filter((row) => row.trim().startsWith('|'))
          .map((row) =>
            "<tr>" +
            row
              .split('|')
              .filter((c) => c.trim().length > 0)
              .map((c) => `<td class="border px-2 py-1">${c.trim()}</td>`)
              .join("") +
            "</tr>"
          )
          .join("");
        return `<table class="border-collapse border my-3 text-sm w-full">${headers ? `<thead><tr>${headers}</tr></thead>` : ""}<tbody>${rows}</tbody></table>`;
      }
    );

    // --- HIGHLIGHT BOXES ---
    formattedText = formattedText.replace(/⚠️\s*(.*?)(?=\n|$)/g, '<div class="bg-yellow-100 border-l-4 border-yellow-400 p-3 my-2"><span class="text-yellow-800">⚠️ $1</span></div>');
    formattedText = formattedText.replace(/💡\s*(.*?)(?=\n|$)/g, '<div class="bg-blue-100 border-l-4 border-blue-400 p-3 my-2"><span class="text-blue-800">💡 $1</span></div>');
    formattedText = formattedText.replace(/✅\s*(.*?)(?=\n|$)/g, '<div class="bg-green-100 border-l-4 border-green-400 p-3 my-2"><span class="text-green-800">✅ $1</span></div>');

    // --- PARAGRAPHS & LINE BREAKS ---
    formattedText = formattedText.replace(/\n{2,}/g, "</p><p>");
    formattedText = formattedText.replace(/\n/g, "<br>");
    if (!formattedText.startsWith("<")) {
      formattedText = `<p>${formattedText}</p>`;
    }

    return formattedText;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat state from localStorage on mount and when authentication changes
  useEffect(() => {
    const loadChatState = () => {
      try {
        const savedMessages = localStorage.getItem('fasalam_chat_messages');
        const savedCoords = localStorage.getItem('fasalam_chat_coords');

        if (savedMessages) {
          const parsedMessages = JSON.parse(savedMessages);
          // Format existing AI messages that might not be formatted yet
          const formattedMessages = parsedMessages.map(msg => {
            if (msg.role === 'assistant' && msg.content && !msg.content.includes('<')) {
              // If it's an AI message and doesn't contain HTML, format it
              return {
                ...msg,
                content: formatMessageText(msg.content)
              };
            }
            return msg;
          });
          setMessages(formattedMessages);
        }

        if (savedCoords) {
          setCoords(JSON.parse(savedCoords));
        }
      } catch (error) {
        console.error('Error loading chat state:', error);
      }
    };

    loadChatState();
  }, [isAuthenticated]); // Re-load when authentication state changes

  // Save chat state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('fasalam_chat_messages', JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving chat state:', error);
    }
  }, [messages]);



  // Save coordinates when they change
  useEffect(() => {
    if (coords.lat && coords.lon) {
      try {
        localStorage.setItem('fasalam_chat_coords', JSON.stringify(coords));
      } catch (error) {
        console.error('Error saving coordinates:', error);
      }
    }
  }, [coords]);

  useEffect(() => {
    setIsMounted(true);
    try {
      setIsLoggedIn(isAuthenticated);
      setRemaining(chatLimit.getRemaining());
      setVoiceRemaining(chatLimit.getVoiceRemaining());
    } catch { }
  }, [isAuthenticated]);



  // Voice recording functions
  const startRecording = async () => {
    try {
      // Allow autoplay again for new outgoing user action
      try { if (typeof window !== 'undefined') window.disableAutoPlay = false; } catch { }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioChunks(chunks);
        stream.getTracks().forEach(track => track.stop());

        // Auto-send the voice message after recording stops
        await sendVoiceMessage(blob);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setAudioChunks([]);
    } catch (error) {
      console.error('Error starting recording:', error);
      setError('Microphone access denied. Please allow microphone access.');
    }
  };

  const stopRecording = async () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const playAudio = (audioBlob) => {
    if (currentAudio) {
      currentAudio.pause();
      setCurrentAudio(null);
      setIsPlaying(false);
    }

    const audio = new Audio(URL.createObjectURL(audioBlob));
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentAudio(null);
    };
    audio.play();
    setCurrentAudio(audio);
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setIsPlaying(false);
    }
  };

  // AI Audio playback functions
  const playAiAudio = async (messageId, voiceBase64) => {
    try {
      console.log('playAiAudio called with:', { messageId, hasVoiceBase64: !!voiceBase64 });
      console.log('voiceBase64 length:', voiceBase64?.length);
      console.log('voiceBase64 preview:', voiceBase64?.substring(0, 100));

      // If clicking on the same audio that's already playing, stop it
      if (currentAiAudioId === messageId && isPlayingAiAudio) {
        stopAiAudio();
        return;
      }

      // Stop any currently playing AI audio
      if (isPlayingAiAudio) {
        stopAiAudio();
      }

      if (!voiceBase64) {
        console.error('No voice_base64 data provided');
        setError('No audio data available');
        return;
      }

      // Set the current AI audio ID and playing state
      setCurrentAiAudioId(messageId);
      setIsPlayingAiAudio(true);

      // Programmatically trigger the audio element to play
      const audioElement = window.aiAudioElements?.[messageId];
      if (audioElement) {

        // Check if the audio source is valid
        if (!audioElement.src || audioElement.src === '') {
          console.error('Audio element has no source');
          setError('Audio source not available');
          setIsPlayingAiAudio(false);
          setCurrentAiAudioId(null);
          return;
        }

        audioElement.currentTime = 0; // Reset to beginning
        audioElement.play().catch(error => {
          console.error('Error playing audio:', error);
          setError('Failed to play audio: ' + error.message);
          setIsPlayingAiAudio(false);
          setCurrentAiAudioId(null);
        });
        console.log('AI audio playback started for message:', messageId);
      } else {
        console.error('Audio element not found for message:', messageId);
        setError('Audio element not found');
        setIsPlayingAiAudio(false);
        setCurrentAiAudioId(null);
      }

    } catch (error) {
      console.error('Error in playAiAudio:', error);
      setError('Failed to play AI audio message');
    }
  };

  const stopAiAudio = () => {
    console.log('stopAiAudio called - stopping AI audio');
    setIsPlayingAiAudio(false);
    setCurrentAiAudioId(null);

    // Stop all AI audio elements
    if (window.aiAudioElements) {
      Object.values(window.aiAudioElements).forEach(audioEl => {
        if (audioEl) {
          audioEl.pause();
          audioEl.currentTime = 0;
        }
      });
    }
    // Stop introduction/background audio as well
    if (window.introAudioEl) {
      try {
        window.introAudioEl.pause();
        window.introAudioEl.currentTime = 0;
      } catch { }
    }
  };

  // Attempt to autoplay AI audio for a given message id once the <audio> element is mounted
  const attemptAutoPlayAiAudio = (messageId, voiceBase64, remainingAttempts = 5) => {
    // If user has interacted with audio (paused), don't auto-play again
    if (typeof window !== 'undefined' && window.disableAutoPlay) return;
    if (!messageId || !voiceBase64 || remainingAttempts <= 0) return;
    setPendingAiAutoplayId(messageId);

    const tryPlay = () => {
      const audioEl = window.aiAudioElements?.[messageId];
      if (audioEl && audioEl.src) {
        // Stop any currently playing AI audio before autoplaying new one
        if (isPlayingAiAudio && currentAiAudioId && currentAiAudioId !== messageId) {
          stopAiAudio();
        }
        try { audioEl.loop = false; } catch { }
        setCurrentAiAudioId(messageId);
        setIsPlayingAiAudio(true);
        audioEl.currentTime = 0;
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.catch(() => {
            // Autoplay might be blocked by the browser; fail silently
            setIsPlayingAiAudio(false);
            setCurrentAiAudioId(null);
          });
        }
      } else {
        // Retry shortly until the element is mounted
        setTimeout(() => attemptAutoPlayAiAudio(messageId, voiceBase64, remainingAttempts - 1), 200);
      }
    };

    // Delay slightly to allow React to render the audio element
    setTimeout(tryPlay, 100);
  };

  const sendVoiceMessage = async (voiceBlob = null) => {
    // Allow autoplay again for new outgoing user action
    try { if (typeof window !== 'undefined') window.disableAutoPlay = false; } catch { }
    const blobToSend = voiceBlob || audioBlob;
    if (!blobToSend) return;

    setError('');

    // Add user's voice message to chat
    const userVoiceMessage = {
      id: `u-voice-${Date.now()}`,
      role: 'user',
      content: '🎤 Voice message',
      isVoice: true,
      audioBlob: blobToSend
    };
    setMessages(prev => [...prev, userVoiceMessage]);

    // Add thinking message
    const thinkingMessage = { id: `t-${Date.now()}`, role: 'assistant', content: '', isThinking: true };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      const data = await chatbotService.sendMessage({
        message: '',
        audioFile: blobToSend,
        language: 'hi',
        userId: isLoggedIn ? user?.id : null,
        lat: coords.lat,
        lon: coords.lon
      });

      const botText = data?.response || 'I understand your message.';
      const formattedText = formatMessageText(botText);

      const botMessage = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        content: formattedText,
        isVoice: true,
        voice_base64: data?.voice_base64 || null
      };

      // Replace thinking message with actual response
      setMessages((prev) => prev.map(msg =>
        msg.isThinking ? botMessage : msg
      ));
      // Try to autoplay the AI audio in background if available
      if (botMessage.voice_base64) {
        // Ensure the popup is open before attempting autoplay
        if (!isExpanded) setIsExpanded(true);
        // Defer autoplay to allow DOM to render the <audio> element
        setTimeout(() => attemptAutoPlayAiAudio(botMessage.id, botMessage.voice_base64, 8), 150);
      }
      setAudioBlob(null);
    } catch (err) {
      console.error('Voice message error:', err);
      setError('Voice message failed. Please try again.');
      // Remove thinking message on error
      setMessages(prev => prev.filter(msg => !msg.isThinking));
    }
  };

  const handleToggle = () => {
    if (!isExpanded) {
      // Capture geolocation once when chat opens
      if (!coords.lat && !coords.lon) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setCoords({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          (error) => {
            console.log('Geolocation error:', error);
          }
        );
      }

      // Seed welcome message only if no messages exist
      if (messages.length === 0) {
        const welcomeText = 'नमस्ते! मैं फसलम एआई हूँ। मैं आपकी बाज़ार ज़रूरतों में आपकी मदद करने के लिए यहाँ हूँ। आप मुझे बताए कि मैं आपकी ख़रीद या बिक्री की ज़रूरतों में कैसे मदद कर सकती हूँ।';
        const formattedWelcome = formatMessageText(welcomeText);
        const welcomeId = `welcome-${Date.now()}`;
        setMessages([
          {
            id: welcomeId,
            role: 'assistant',
            content: formattedWelcome
          }
        ]);

        // Autoplay local introduction audio once rendered
        setTimeout(() => {
          try {
            if (!window.aiAudioElements) window.aiAudioElements = {};
            // Create a hidden audio element if not yet available via message render
            const hiddenAudio = new Audio(introductionAudio);
            hiddenAudio.preload = 'auto';
            hiddenAudio.onplay = () => {
              setCurrentAiAudioId(welcomeId);
              setIsPlayingAiAudio(true);
            };
            hiddenAudio.onended = () => {
              if (currentAiAudioId === welcomeId) {
                setIsPlayingAiAudio(false);
                setCurrentAiAudioId(null);
              }
            };
            window.introAudioEl = hiddenAudio;
            hiddenAudio.play().catch(() => {
              // Autoplay blocked; ignore
            });
          } catch { }
        }, 200);

        // Auto open the bot window after greeting is scheduled (defer to avoid flicker)
        setTimeout(() => setIsExpanded(true), 100);
      }

      // Auto-scroll to bottom when chat opens
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
    setIsExpanded(!isExpanded);
  };

  const handleClose = () => {
    setIsExpanded(false);
  };

  const handleSend = async () => {
    // Allow autoplay again for new outgoing user action
    try { if (typeof window !== 'undefined') window.disableAutoPlay = false; } catch { }
    if (!inputText.trim()) {
      return;
    }

    const userMessage = { id: `u-${Date.now()}`, role: 'user', content: inputText.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsSending(true);
    setError('');

    // Add thinking message
    const thinkingMessage = { id: `t-${Date.now()}`, role: 'assistant', content: '', isThinking: true };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      const data = await chatbotService.sendMessage({
        message: userMessage.content,
        language: 'hi',
        userId: isLoggedIn ? user?.id : null,
        lat: coords.lat,
        lon: coords.lon
      });

      const botText = data?.response || 'I understand your message.';
      const formattedText = formatMessageText(botText);
      const botMessage = { id: `b-${Date.now()}`, role: 'assistant', content: formattedText };

      // Replace thinking message with actual response
      setMessages((prev) => prev.map(msg =>
        msg.isThinking ? botMessage : msg
      ));
    } catch (err) {
      console.error('Message error:', err);
      setError('Message failed. Please try again.');
      // Remove thinking message on error
      setMessages(prev => prev.filter(msg => !msg.isThinking));
    } finally {
      setIsSending(false);
    }
  };



  if (!isMounted) return null;

  return (
    <div className="fixed right-3 md:right-6 bottom-6 z-50 flex flex-col items-end">
      {/* Enhanced Need Assistance Box */}
      <div className="mb-1 bg-gradient-to-r from-red-500 via-pink-500 to-red-600 text-white text-center py-1.5 px-2.5 rounded-xl shadow-xl border border-red-400 min-w-28 transform hover:scale-105 transition-all duration-300 cursor-pointer backdrop-blur-sm">
        <div className="flex items-center justify-center space-x-1.5">
          <div className="relative">
            <div className="absolute inset-0 bg-white rounded-full blur-sm opacity-30 animate-pulse"></div>
            <svg className="relative w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="text-xs font-bold tracking-wide">Need Help?</span>
        </div>
      </div>

      {/* Chat Panel */}
      {isExpanded && (
        <div className={`mb-2 bg-gradient-to-br from-white via-gray-50 to-white rounded-2xl shadow-xl border border-gray-200 p-3 w-80 md:w-96 transform transition-all duration-700 animate-slideInFromLeft backdrop-blur-sm overflow-hidden ${inputMode === 'voice' && isRecording ? 'max-h-[60vh]' : 'max-h-[75vh]'}`}>
          {/* Enhanced Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-500 rounded-full blur-md opacity-40 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-green-100 to-blue-100 p-1.5 rounded-full border-2 border-green-200">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-base bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  फसलम AI
                </h3>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-all duration-300 hover:scale-110 p-1.5 rounded-full hover:bg-gray-100 group"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Container */}
          <div className={`${inputMode === 'voice' && isRecording ? 'h-48' : 'h-64'} overflow-y-auto space-y-2.5 p-2 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 shadow-inner scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100`}>
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${m.role === 'user'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl rounded-br-md shadow-md'
                  : 'bg-gradient-to-r from-white to-gray-50 text-gray-800 border border-gray-200 rounded-xl rounded-bl-md shadow-sm'
                  }`}>
                  <div className="px-3 py-2">
                    {m.isThinking ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce delay-100"></div>
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce delay-200"></div>
                        </div>
                        <span className="text-gray-600 font-medium text-sm">AI is thinking...</span>
                      </div>
                    ) : (
                      <div className="prose prose-sm max-w-none leading-relaxed">
                        {m.role === 'assistant' ? (
                          <div dangerouslySetInnerHTML={{ __html: m.content }} />
                        ) : (
                          <div>{m.content}</div>
                        )}
                        {m.role === 'user' && m.isVoice && m.audioBlob && (
                          <div className="mt-3 flex items-center space-x-2">
                            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 flex items-center space-x-2">
                              <div className="w-8 h-8 bg-white/30 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                </svg>
                              </div>
                              <button
                                onClick={() => isPlaying ? stopAudio() : playAudio(m.audioBlob)}
                                className="flex items-center space-x-2 px-3 py-2 bg-white/30 text-white rounded-lg hover:bg-white/40 transition-all duration-200 transform hover:scale-105"
                              >
                                {isPlaying ? (
                                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                                  </svg>
                                ) : (
                                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                )}
                                <span className="text-sm font-medium">Play Voice</span>
                              </button>
                            </div>
                          </div>
                        )}
                        {m.role === 'assistant' && m.voice_base64 && (
                          <div className="mt-4 mb-2 flex flex-col items-start">
                            <div className="flex flex-col w-full bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 shadow-lg">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                    </svg>
                                  </div>
                                  <div></div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {currentAiAudioId === m.id && isPlayingAiAudio ? (
                                    <button
                                      onClick={() => {
                                        // Stop only this message if possible, otherwise stop all
                                        const el = window.aiAudioElements?.[m.id];
                                        if (el) {
                                          try { el.pause(); el.currentTime = 0; } catch { }
                                        }
                                        if (currentAiAudioId === m.id) {
                                          setIsPlayingAiAudio(false);
                                          setCurrentAiAudioId(null);
                                        }
                                        // Also pause intro audio if any
                                        if (window.introAudioEl) {
                                          try { window.introAudioEl.pause(); } catch { }
                                        }
                                      }}
                                      className="px-3 py-1.5 text-sm rounded-lg bg-red-500 text-white"
                                      title="Stop"
                                    >
                                      Stop
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        // Play this message
                                        const el = window.aiAudioElements?.[m.id];
                                        if (el) {
                                          // Ensure no other AI audio is playing
                                          if (window.aiAudioElements) {
                                            Object.entries(window.aiAudioElements).forEach(([key, audioEl]) => {
                                              if (key !== m.id && audioEl) {
                                                try { audioEl.pause(); audioEl.currentTime = 0; } catch { }
                                              }
                                            });
                                          }
                                          // Stop intro
                                          if (window.introAudioEl) {
                                            try { window.introAudioEl.pause(); } catch { }
                                          }
                                          try {
                                            el.loop = false;
                                            el.currentTime = 0;
                                            el.play().then(() => {
                                              setCurrentAiAudioId(m.id);
                                              setIsPlayingAiAudio(true);
                                            }).catch(() => { });
                                          } catch { }
                                        }
                                      }}
                                      className="px-3 py-1.5 text-sm rounded-lg bg-green-600 text-white"
                                      title="Play"
                                    >
                                      Play
                                    </button>
                                  )}
                                  <a
                                    href={m.voice_base64}
                                    download={`ai-voice-${m.id}.mp3`}
                                    className="px-3 py-1.5 text-sm rounded-lg bg-blue-100 text-blue-700"
                                    title="Download audio"
                                  >
                                    Download
                                  </a>
                                </div>
                              </div>
                              <audio
                                ref={(el) => {
                                  if (el) {
                                    // Store audio element reference for better control
                                    if (!window.aiAudioElements) window.aiAudioElements = {};
                                    window.aiAudioElements[m.id] = el;

                                    // Debug: Log audio element creation
                                    console.log('Audio element created for message:', m.id);
                                    console.log('Audio src set to:', el.src);
                                  }
                                }}
                                src={m.voice_base64}
                                onPlay={() => {
                                  console.log('AI audio started playing for message:', m.id);
                                  // Stop intro audio if it is playing
                                  if (window.introAudioEl) {
                                    try { window.introAudioEl.pause(); } catch { }
                                  }
                                  setCurrentAiAudioId(m.id);
                                  setIsPlayingAiAudio(true);
                                }}
                                onEnded={() => {
                                  console.log('AI audio ended for message:', m.id);
                                  if (currentAiAudioId === m.id) {
                                    setIsPlayingAiAudio(false);
                                    setCurrentAiAudioId(null);
                                  }
                                }}
                                onPause={() => {
                                  // User actively paused - disable future autoplay attempts this session
                                  if (typeof window !== 'undefined') window.disableAutoPlay = true;
                                  if (currentAiAudioId === m.id) setIsPlayingAiAudio(false);
                                }}
                                className="hidden"
                                style={{ background: "#ffffff" }}
                                controls={false}
                              >
                                Your browser does not support the audio element.
                              </audio>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="text-center text-gray-400 py-12">
                <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-sm">Type your question here...</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-2 p-2 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-lg text-red-700 text-sm flex items-center space-x-2">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}


          {/* Input Section */}
          <div className="mt-4">
            {/* Mode Toggle */}
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gray-100 rounded-full p-1 flex">
                <button
                  onClick={() => setInputMode('text')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${inputMode === 'text'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>Text</span>
                  </div>
                </button>
                <button
                  onClick={() => setInputMode('voice')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${inputMode === 'voice'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  <div className="flex items-center space-x-2">
                    <Mic className="w-4 h-4" />
                    <span>Voice</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Text Input Mode */}
            {inputMode === 'text' && (
              <div className="flex items-center space-x-2">
                <div className="flex-1 relative">
                  <input
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                    placeholder="Type your question here..."
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all duration-300 bg-white shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                    disabled={isSending}
                  />
                  {inputText && (
                    <button
                      onClick={() => setInputText('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button
                  onClick={handleSend}
                  disabled={isSending || !inputText.trim()}
                  className={`px-6 py-3 rounded-xl text-white font-medium transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 ${isSending || !inputText.trim()
                    ? 'bg-gray-300 cursor-not-allowed shadow-sm'
                    : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg'
                    }`}
                >
                  {isSending ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Send className="h-4 w-4" />
                      <span>Send</span>
                    </div>
                  )}
                </button>
              </div>
            )}

            {/* Voice Input Mode */}
            {inputMode === 'voice' && (
              <div className="flex flex-col items-center space-y-4">
                {/* Large Microphone Button */}
                <div className="relative">
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-20 h-20 rounded-full transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-offset-2 ${isRecording
                      ? 'bg-red-500 text-white animate-pulse shadow-lg focus:ring-red-300'
                      : 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-xl hover:shadow-2xl focus:ring-blue-300'
                      }`}
                  >
                    {isRecording ? (
                      <MicOff className="h-8 w-8 mx-auto" />
                    ) : (
                      <Mic className="h-8 w-8 mx-auto" />
                    )}
                  </button>

                  {/* Recording indicator */}
                  {isRecording && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full animate-ping"></div>
                  )}
                </div>

                {/* Voice Status Text */}
                <div className="text-center">
                  {isRecording ? (
                    <div className="flex items-center space-x-2 text-red-600">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium">Recording... Click to stop and send</span>
                    </div>
                  ) : (
                    <div className="text-gray-600">
                      <p className="text-sm font-medium">Click the microphone to start recording</p>
                      <p className="text-xs text-gray-500 mt-1">Click again to stop and auto-send</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>


        </div>
      )}

      {/* Main Floating Button */}
      <div
        className="relative cursor-pointer transition-all duration-500 hover:scale-110 group"
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleToggle();
          }
        }}
        tabIndex={0}
        role="button"
        aria-label="Toggle Fasalam AI promotion"
      >
        <div className="relative">
          {/* Enhanced background glow effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 rounded-full blur-2xl opacity-30 animate-pulse group-hover:opacity-50 transition-opacity duration-500"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-green-300 to-blue-400 rounded-full blur-xl opacity-40 animate-ping group-hover:animate-pulse transition-all duration-500"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-lg opacity-20 animate-bounce group-hover:opacity-40 transition-opacity duration-500"></div>

          {/* Main button with enhanced design */}
          <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-full p-3 md:p-4 shadow-2xl border-4 border-green-200 hover:border-green-400 transition-all duration-500 backdrop-blur-sm group-hover:shadow-green-200/50 group-hover:shadow-3xl">
            <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <svg className="relative w-8 h-8 md:w-10 md:h-10 text-green-600 drop-shadow-lg group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>

          {/* Enhanced notification dot */}
          <div className="absolute -top-2 -right-2 w-4 h-4 md:w-5 md:h-5 bg-gradient-to-r from-red-500 via-pink-500 to-red-600 rounded-full animate-bounce shadow-lg border-2 border-white group-hover:scale-125 transition-transform duration-300">
            <div className="absolute inset-1 bg-red-400 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 bg-white rounded-full opacity-20 animate-ping"></div>
          </div>

          {/* Floating particles effect */}
          <div className="absolute -top-4 -left-4 w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-60"></div>
          <div className="absolute -bottom-2 -right-4 w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping opacity-40 delay-1000"></div>
          <div className="absolute -top-2 -left-6 w-1 h-1 bg-green-400 rounded-full animate-ping opacity-50 delay-500"></div>
        </div>
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes slideInFromLeft {
          0% {
            opacity: 0;
            transform: translateX(100px) scale(0.8);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
        
        .animate-slideInFromLeft {
          animation: slideInFromLeft 0.7s ease-out;
        }
        
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        
        .scrollbar-thumb-gray-300::-webkit-scrollbar-thumb {
          background-color: #d1d5db;
          border-radius: 6px;
        }
        
        .scrollbar-track-gray-100::-webkit-scrollbar-track {
          background-color: #f3f4f6;
          border-radius: 6px;
        }
        
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
      `}</style>
    </div>
  );
}
