import React, { createContext, useState, useEffect, useRef, useContext } from 'react';

const AppContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api';

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Direct chat modal orchestration state
  const [activeDirectChat, setActiveDirectChat] = useState(null); // { uid, name, course, year, verification_status } or null

  // Real-Time In-App Push Notification State
  const [activeNotification, setActiveNotification] = useState(null); // { senderName, text, recipientProfile, type } or null

  // Reference to track previous last message timestamps deterministically
  const prevChatsRef = useRef({});

  const fetchAuthStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/auth/status`);
      if (!res.ok) throw new Error('Failed to fetch auth status');
      const data = await res.json();
      setCurrentUser(data.current_user);
      setAllUsers(data.all_users);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Backend server not connected. Make sure the Flask app is running on port 5050.');
    } finally {
      setLoading(false);
    }
  };

  const switchUser = async (uid) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/auth/switch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid })
      });
      if (!res.ok) throw new Error('Failed to switch user');
      const data = await res.json();
      if (data.success) {
        setActiveDirectChat(null);
        setActiveNotification(null);
        prevChatsRef.current = {}; // Reset tracking
        await fetchAuthStatus();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (email, password) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }
      if (data.success) {
        setActiveDirectChat(null);
        setActiveNotification(null);
        prevChatsRef.current = {};
        await fetchAuthStatus();
        return { success: true };
      }
      return { success: false, error: 'Login failed' };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST'
      });
      if (res.ok) {
        setCurrentUser(null);
        setActiveDirectChat(null);
        setActiveNotification(null);
        prevChatsRef.current = {};
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signupUser = async (userData) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to sign up');
      }
      if (data.success) {
        setActiveDirectChat(null);
        setActiveNotification(null);
        prevChatsRef.current = {};
        await fetchAuthStatus();
        return { success: true };
      }
      return { success: false, error: 'Signup failed' };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const requestVerification = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/verification/request`, {
        method: 'POST'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to request verification');
      await fetchAuthStatus();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // --- DIRECT MESSAGING OPERATIONS ---

  const fetchChats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/chats`);
      if (!res.ok) throw new Error('Failed to fetch conversation list');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const fetchChatHistory = async (recipientId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/chat/${recipientId}`);
      if (!res.ok) throw new Error('Failed to fetch chat history');
      return await res.json();
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const sendDirectMessage = async (recipientId, text) => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient_id: recipientId, text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      return { success: true, message: data.message };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // --- CAMPUS GROUPS OPERATIONS ---

  const fetchGroups = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups`);
      if (!res.ok) throw new Error('Failed to fetch groups');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const createGroup = async (groupData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groupData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create group');
      return { success: true, group: data.group };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const joinGroup = async (groupId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/join`, {
        method: 'POST'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to join group');
      return { success: true, group: data.group };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const leaveGroup = async (groupId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/leave`, {
        method: 'POST'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to leave group');
      return { success: true, group: data.group };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/messages`);
      if (!res.ok) throw new Error('Failed to fetch group messages');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const sendGroupMessage = async (groupId, text) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/messages/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send group message');
      return { success: true, message: data.message };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // --- BACKGROUND POLLING NOTIFICATION LISTENER ---
  useEffect(() => {
    if (!currentUser) return;

    const checkNewMessages = async () => {
      const activeChats = await fetchChats();
      if (!activeChats || activeChats.length === 0) return;

      activeChats.forEach(chat => {
        const chatId = chat.chat_id;
        const lastMsg = chat.last_message;
        
        if (lastMsg) {
          const prevTimestamp = prevChatsRef.current[chatId];
          const currentTimestamp = lastMsg.timestamp;

          // If this is an updated message timestamp, and we've already tracked messages before
          if (prevTimestamp && prevTimestamp !== currentTimestamp) {
            // Check if I am NOT the sender, and the chat modal is NOT actively open with them!
            const isFromOtherUser = lastMsg.sender_id !== currentUser.uid;
            const isChatNotActive = !activeDirectChat || activeDirectChat.uid !== chat.recipient.uid;

            if (isFromOtherUser && isChatNotActive) {
              // Trigger premium push notification toast!
              setActiveNotification({
                senderName: chat.recipient.name,
                text: lastMsg.text,
                recipientProfile: chat.recipient,
                type: 'direct_message'
              });
            }
          }
          // Record current timestamp
          prevChatsRef.current[chatId] = currentTimestamp;
        }
      });
    };

    // Poll every 4 seconds
    const interval = setInterval(checkNewMessages, 4000);
    return () => clearInterval(interval);
  }, [currentUser, activeDirectChat]);

  useEffect(() => {
    fetchAuthStatus();
  }, []);

  return (
    <AppContext.Provider value={{
      currentUser,
      allUsers,
      loading,
      error,
      apiBaseUrl: API_BASE_URL,
      activeDirectChat,
      setActiveDirectChat,
      activeNotification,
      setActiveNotification,
      fetchAuthStatus,
      switchUser,
      loginUser,
      logoutUser,
      signupUser,
      requestVerification,
      fetchChats,
      fetchChatHistory,
      sendDirectMessage,
      fetchGroups,
      createGroup,
      joinGroup,
      leaveGroup,
      fetchGroupMessages,
      sendGroupMessage
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
