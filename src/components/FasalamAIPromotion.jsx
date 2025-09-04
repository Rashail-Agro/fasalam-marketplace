import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, X, Play, Pause, AlertCircle } from 'lucide-react';
import { chatbotService, chatLimit } from '../services/chatbot';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from './LoginModal';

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
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);

  // AI Audio playback states
  const [isPlayingAiAudio, setIsPlayingAiAudio] = useState(false);
  const [currentAiAudioId, setCurrentAiAudioId] = useState(null);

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

  // Load chat state from localStorage on mount
  useEffect(() => {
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
  }, []);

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
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioChunks(chunks);
        stream.getTracks().forEach(track => track.stop());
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

  const stopRecording = () => {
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
  };

  const sendVoiceMessage = async () => {
    if (!audioBlob) return;

    setIsProcessingVoice(true);
    setError('');

    // Add user's voice message to chat
    const userVoiceMessage = {
      id: `u-voice-${Date.now()}`,
      role: 'user',
      content: '🎤 Voice message',
      isVoice: true,
      audioBlob: audioBlob
    };
    setMessages(prev => [...prev, userVoiceMessage]);

    try {
      const data = await chatbotService.sendMessage({
        message: '',
        audioFile: audioBlob,
        language: 'en',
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

      setMessages(prev => [...prev, botMessage]);
      setAudioBlob(null);
    } catch (err) {
      console.error('Voice message error:', err);
      setError('Voice message failed. Please try again.');
    } finally {
      setIsProcessingVoice(false);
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
        const welcomeText = 'Hello! I am Fasalam AI. I can help you with your agricultural problems. You can send text or voice messages.';
        const formattedWelcome = formatMessageText(welcomeText);
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: formattedWelcome
          }
        ]);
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
        language: 'en',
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
    <div className="fixed right-3 md:right-6 bottom-6 z-50 flex flex-col items-end space-y-3">
      {/* Enhanced Need Assistance Box */}
      <div className="mb-2 bg-gradient-to-r from-red-500 via-pink-500 to-red-600 text-white text-center py-1.5 px-2.5 rounded-xl shadow-xl border border-red-400 min-w-28 transform hover:scale-105 transition-all duration-300 cursor-pointer backdrop-blur-sm">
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
        <div className="mb-3 bg-gradient-to-br from-white via-gray-50 to-white rounded-2xl shadow-xl border border-gray-200 p-3 w-72 md:w-80 transform transition-all duration-700 animate-slideInFromLeft backdrop-blur-sm overflow-hidden">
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
                <div className="flex items-center space-x-1.5">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                  <p className="text-xs text-gray-500">
                    Messages: <span className="font-semibold text-green-600 ml-1">Unlimited</span>
                  </p>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
                  <p className="text-xs text-gray-500">
                    Voice: <span className="font-semibold text-blue-600 ml-1">Unlimited</span>
                  </p>
                </div>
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
          <div className="h-64 overflow-y-auto space-y-2.5 p-2 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 shadow-inner scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] transform transition-all duration-300 hover:scale-105 ${m.role === 'user'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl rounded-br-md shadow-md'
                  : 'bg-gradient-to-r from-white to-gray-50 text-gray-800 border border-gray-200 rounded-xl rounded-bl-md shadow-sm hover:shadow-md'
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
                          <div className="mt-2 flex items-center space-x-2">
                            <button
                              onClick={() => isPlaying ? stopAudio() : playAudio(m.audioBlob)}
                              className="flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                            >
                              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                              <span className="text-xs">Play Voice</span>
                            </button>
                          </div>
                        )}
                        {m.role === 'assistant' && m.voice_base64 && (
                          <div className="mb-3 flex flex-col items-start">
                            <div className="flex flex-col w-full my-2">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="text-xs text-gray-500">🔊 AI Voice Response</span>
                                <button
                                  className={`px-2 py-1 text-xs rounded transition ${currentAiAudioId === m.id && isPlayingAiAudio
                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                    }`}
                                  onClick={() => {
                                    if (currentAiAudioId === m.id && isPlayingAiAudio) {
                                      stopAiAudio();
                                    } else {
                                      playAiAudio(m.id, m.voice_base64);
                                    }
                                  }}
                                  title={currentAiAudioId === m.id && isPlayingAiAudio ? "Stop" : "Play from start"}
                                >
                                  {currentAiAudioId === m.id && isPlayingAiAudio ? 'Stop' : 'Play'}
                                </button>
                                <a
                                  href={m.voice_base64}
                                  download={`ai-voice-${m.id}.mp3`}
                                  className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                                  title="Download audio"
                                >
                                  Download
                                </a>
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
                                  if (currentAiAudioId === m.id) {
                                    setIsPlayingAiAudio(false);
                                  }
                                }}
                                className="w-full rounded shadow"
                                style={{ background: "#f9fafb" }}
                                controls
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

          {/* Voice Recording Section */}
          {audioBlob && (
            <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Mic className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-blue-800">Voice Message Ready</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => isPlaying ? stopAudio() : playAudio(audioBlob)}
                    className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => setAudioBlob(null)}
                    className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <button
                onClick={sendVoiceMessage}
                disabled={isProcessingVoice}
                className="w-full mt-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isProcessingVoice ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Voice Message</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Input Section */}
          <div className="mt-3 flex items-center space-x-2">
            <div className="flex-1 relative">
              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                placeholder="Type your question here..."
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all duration-300 bg-white shadow-sm hover:shadow-md disabled:bg-gray-100 disabled:cursor-not-allowed"
                disabled={isSending}
              />
              {inputText && (
                <button
                  onClick={() => setInputText('')}
                  className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessingVoice}
              className={`p-2 rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 ${isRecording
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
                }`}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button
              onClick={handleSend}
              disabled={isSending}
              className={`px-4 py-2 rounded-xl text-white font-medium transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 ${isSending
                ? 'bg-gray-300 cursor-not-allowed shadow-sm'
                : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg'
                }`}
            >
              {isSending ? (
                <div className="flex items-center space-x-1.5">
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm">Sending...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <Send className="h-3.5 w-3.5" />
                  <span className="text-sm">Send</span>
                </div>
              )}
            </button>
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
