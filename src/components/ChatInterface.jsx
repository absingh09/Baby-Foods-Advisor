import React, { useState, useEffect, useRef } from 'react';
import { Send, Baby, Info } from 'lucide-react';
import { processMessage, INITIAL_GREETING } from '../lib/nurtureByte';
import clsx from 'clsx';

// Simple Message Bubble Component
const MessageBubble = ({ role, content }) => {
    const isUser = role === 'user';

    // Basic parsing for bold and bullet points if coming from bot
    const formatContent = (text) => {
        if (isUser) return text;

        // Split by newlines to handle blocks
        return text.split('\n').map((line, i) => {
            // Bold handling: **text**
            const parts = line.split(/(\*\*.*?\*\*)/g);

            return (
                <div key={i} className={clsx("min-h-[1.5rem]", {
                    "pl-4 list-disc": line.trim().startsWith('* ') // Bullet points
                })}>
                    {line.trim().startsWith('* ') && <span className="mr-2">•</span>}
                    {parts.map((part, j) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={j}>{part.slice(2, -2)}</strong>;
                        }
                        // Strip leading asterisk if it's a bullet point line
                        return <span key={j}>{line.trim().startsWith('* ') ? part.replace(/^\*\s*/, '') : part}</span>;
                    })}
                </div>
            );
        });
    };

    return (
        <div className={clsx("flex w-full mb-4", isUser ? "justify-end" : "justify-start")}>
            <div className={clsx(
                "max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl shadow-sm text-sm sm:text-base leading-relaxed whitespace-pre-wrap",
                isUser
                    ? "bg-nature-600 text-white rounded-br-none"
                    : "bg-white text-nature-900 border border-nature-200 rounded-bl-none"
            )}>
                {formatContent(content)}
            </div>
        </div>
    );
};

export default function ChatInterface() {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: INITIAL_GREETING }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const responseText = await processMessage(input, messages);
            const botMsg = { role: 'assistant', content: responseText };

            // Simulate network delay for natural feel
            setTimeout(() => {
                setMessages(prev => [...prev, botMsg]);
                setIsTyping(false);
            }, 1000);
        } catch (error) {
            console.error("Error processing message:", error);
            setIsTyping(false);
        }
    };

    return (
        <div className="flex flex-col h-screen bg-nature-50 font-sans">
            {/* Header */}
            <header className="bg-white border-b border-nature-200 p-4 flex items-center shadow-sm sticky top-0 z-10">
                <div className="bg-nature-100 p-2 rounded-full mr-3">
                    <Baby className="w-6 h-6 text-nature-600" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-nature-800">NurtureByte</h1>
                    <p className="text-xs text-nature-500">Specialist Baby Nutrition Consultant</p>
                </div>
                <div className="ml-auto">
                    <Info className="w-5 h-5 text-nature-400" />
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                <div className="text-center text-xs text-nature-400 mb-4">
                    <p>Please consult a pediatrician for medical advice.</p>
                </div>

                {messages.map((msg, idx) => (
                    <MessageBubble key={idx} role={msg.role} content={msg.content} />
                ))}

                {isTyping && (
                    <div className="flex justify-start mb-4">
                        <div className="bg-white border border-nature-200 p-3 rounded-2xl rounded-bl-none shadow-sm">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-nature-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 bg-nature-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 bg-nature-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-nature-200 sticky bottom-0">
                <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about meal ideas (e.g., 'Breakfast for 8 month old')..."
                        className="w-full pl-5 pr-12 py-3.5 bg-nature-50 border border-nature-200 rounded-full focus:outline-none focus:ring-2 focus:ring-nature-300 focus:border-transparent text-nature-900 placeholder-nature-400 shadow-sm transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isTyping}
                        className="absolute right-2 p-2 bg-nature-600 text-white rounded-full hover:bg-nature-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
}
