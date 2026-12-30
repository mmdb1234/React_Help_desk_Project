// src/services/websocketService.js
class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = [];
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.reconnectDelay = 5000;
    this.isConnected = false;
    this.currentTicketId = null;
    this.currentToken = null;
  }

  connect(ticketId, token) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN && this.currentTicketId === ticketId) {
      console.log('WebSocket already connected');
      return;
    }

    
    if (this.socket) {
      this.disconnect();
    }

    this.currentTicketId = ticketId;
    this.currentToken = token;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = import.meta.env.VITE_WS_URL || window.location.host;
    const wsUrl = `${wsProtocol}//${wsHost}/ws/chat/${ticketId}/?token=${token}`;
    
    console.log('🟢 Connecting to WebSocket:', wsUrl.replace(token, 'TOKEN_HIDDEN'));
    
    try {
      this.socket = new WebSocket(wsUrl);
      
      this.socket.onopen = () => {
        console.log('✅ WebSocket connected for ticket:', ticketId);
        this.isConnected = true;
        this.reconnectAttempts = 0;
      };
      
      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📨 WebSocket message received:', data);
          this.listeners.forEach(listener => {
            try {
              listener(data);
            } catch (err) {
              console.error('Error in listener:', err);
            }
          });
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      this.socket.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.isConnected = false;
      };
      
      this.socket.onclose = (event) => {
        console.log(`🔌 WebSocket disconnected: ${event.code} - ${event.reason}`);
        this.isConnected = false;
        
        
        if (event.code === 4003) {
          console.error('Access denied to this ticket. Check user permissions.');
          return;
        }
        
        // reconnect 
        if (this.reconnectAttempts < this.maxReconnectAttempts && event.code !== 1000) {
          setTimeout(() => {
            this.reconnectAttempts++;
            console.log(`🔄 Reconnecting attempt ${this.reconnectAttempts}...`);
            this.connect(ticketId, token);
          }, this.reconnectDelay);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }

  sendMessage(message) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      const messageStr = JSON.stringify(message);
      this.socket.send(messageStr);
      console.log('📤 Message sent:', message);
      return true;
    } else {
      console.warn('⚠️ WebSocket not connected. State:', this.socket?.readyState);
      return false;
    }
  }

  sendTypingStatus(isTyping) {
    this.sendMessage({
      type: 'typing',
      is_typing: isTyping
    });
  }

  sendStatusUpdate(newStatus) {
    this.sendMessage({
      type: 'status_update',
      status: newStatus
    });
  }

  addListener(callback) {
    this.listeners.push(callback);
    console.log('Listener added. Total listeners:', this.listeners.length);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
    console.log('Listener removed. Total listeners:', this.listeners.length);
  }

  disconnect() {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.close(1000, 'Normal closure');
    }
    this.socket = null;
    this.listeners = [];
    this.isConnected = false;
    this.currentTicketId = null;
    this.currentToken = null;
    console.log('WebSocket disconnected manually');
  }
}

export default new WebSocketService();
