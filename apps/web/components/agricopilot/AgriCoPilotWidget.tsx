'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, Mic, Globe2 } from 'lucide-react';
import styles from './AgriCoPilotWidget.module.css';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  lang?: 'EN' | 'SW' | 'KI';
  timestamp: string;
}

export const AgriCoPilotWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [lang, setLang] = useState<'EN' | 'SW' | 'KI'>('EN');

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Jambo! I am AgriCoPilot AI. How can I help with your crops or livestock today? (Ask in Swahili or English)',
      lang: 'EN',
      timestamp: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    // AI Automated Response Engine
    setTimeout(() => {
      let replyText = "Based on current soil NPK and rain forecast, planting maize tomorrow is recommended.";
      const lower = text.toLowerCase();

      if (lower.includes('yellow') || lower.includes('majani') || lower.includes('leaf')) {
        replyText = "Yellowing leaves indicate Nitrogen deficiency. Apply 50kg/acre CAN top-dressing.";
      } else if (lower.includes('mvua') || lower.includes('rain') || lower.includes('weather')) {
        replyText = "Hyperlocal Weather: 68% chance of rainfall over the next 3 days. Delay spraying today.";
      } else if (lower.includes('price') || lower.includes('bei') || lower.includes('market')) {
        replyText = "Current Maize market price is KSh 3,800/bag. Prices are projected to peak in August (+14%).";
      } else if (lower.includes('cow') || lower.includes('ngombe') || lower.includes('calf')) {
        replyText = "Gestation progress noted! Prepare clean dry bedding in Nursery Pen 3 for expected delivery.";
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        lang,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMsg]);
    }, 600);
  };

  return (
    <div className={styles.floatingContainer}>
      {isOpen && (
        <div className={styles.chatWindow}>
          {/* HEADER */}
          <div className={styles.chatHeader}>
            <div className={styles.botInfo}>
              <div className={styles.avatar}>
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className={styles.botName}>AgriCoPilot AI</h4>
                <span className={styles.botStatus}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} /> Online Agronomist
                </span>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* MESSAGES LIST */}
          <div className={styles.messagesList}>
            {messages.map(msg => (
              <div key={msg.id} className={msg.sender === 'bot' ? styles.msgBot : styles.msgUser}>
                {msg.sender === 'bot' && <span className={styles.langPill}>AI Agronomist</span>}
                <div>{msg.text}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* QUICK PROMPT CHIPS */}
          <div className={styles.quickPrompts}>
            <button className={styles.promptChip} onClick={() => handleSendMessage('Why are my maize leaves yellow?')}>
              Why are leaves yellow?
            </button>
            <button className={styles.promptChip} onClick={() => handleSendMessage('Will it rain this week?')}>
              Will it rain this week?
            </button>
            <button className={styles.promptChip} onClick={() => handleSendMessage('What is current maize price?')}>
              Current maize prices
            </button>
          </div>

          {/* CHAT INPUT BAR */}
          <div className={styles.chatInputBar}>
            <input
              className={styles.inputField}
              placeholder="Ask in Swahili or English..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
            />
            <button className={styles.sendBtn} onClick={() => handleSendMessage()}>
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* FLOATING TRIGGER BUTTON */}
      <button className={styles.triggerBtn} onClick={() => setIsOpen(!isOpen)} title="AgriCoPilot AI Chat Assistant">
        <Sparkles size={24} />
        <span className={styles.activeBadge} />
      </button>
    </div>
  );
};
