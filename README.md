Abstract
This project focuses on the design, configuration, and deployment of a group chat system inspired by Internet Relay Chat (IRC) protocols, operating entirely within a Local Area Network (LAN). The system consists of a Python-based WebSocket server and a browser-accessible client built with HTML5, CSS3, and JavaScript. Multiple clients on the same network can connect to the centralised server, register with unique usernames, exchange real-time messages, and observe live user presence — all without any internet connectivity or external services.
The server is implemented using Python's asyncio and websockets libraries, enabling concurrent handling of multiple clients through asynchronous coroutines. All messages are serialised as JSON payloads and transmitted over persistent WebSocket connections. The client interface, served via Python's built-in HTTP server, provides an intuitive chat layout with a sidebar showing active users, a group message area, and a login modal for name registration.
The project successfully achieved all stated objectives: the server handled multiple simultaneous clients without failure, messages were broadcast reliably, live presence updates reflected joins and departures in real time, and duplicate username conflicts were rejected gracefully. This implementation demonstrates core Computer Networks concepts including the client-server model, socket programming, TCP/IP communication, and the WebSocket protocol (RFC 6455).
1. Introduction
1.1 Background of IRC and Group Chat Systems
Internet Relay Chat (IRC) is one of the earliest real-time text communication protocols, conceived by Jarkko Oikarinen in 1988 and formally specified in RFC 1459 (1993). IRC operates on a client-server model: a central server manages connections and routes messages across named channels, while clients connect to send and receive messages. Updated specifications in RFC 2810–2813 (2000) refined the architecture, channel management, and client-server interactions. Despite the rise of modern platforms like Slack and Discord, IRC remains a foundational study case in networking curricula, as its core principles underpin virtually all contemporary group communication systems.
Group chat in a LAN environment follows the same essential mechanics as IRC but within the confined boundaries of a private network. This offers lower latency, higher reliability, and greater privacy, since traffic never traverses the public internet. These properties make LAN-based chat particularly suitable for university laboratories, corporate intranets, and isolated deployment environments.
1.2 Motivation, Scope, and Relevance
The motivation for this project is to gain practical, hands-on experience with real-time networked communication — bridging the gap between textbook theory and working implementation. The scope is limited to a single shared chat room within one LAN subnet, supporting unlimited concurrent clients, without features such as private messaging, file transfer, or encryption. These constraints keep the implementation tractable while still covering all core networking concepts.
This project is directly relevant to the Computer Networks curriculum, providing practical engagement with the client-server model, socket programming, TCP/IP addressing, JSON-based protocol design, and asynchronous I/O. The WebSocket protocol used here (RFC 6455) is the same technology powering modern real-time web applications, making the skills gained immediately applicable to professional software development.
2. Problem Statement and Objectives
2.1 Problem Statement
Many academic and professional LAN environments lack a lightweight, self-contained, real-time communication tool that operates without internet connectivity or reliance on third-party cloud services. Existing messaging applications require external account registration, remote server infrastructure, and continuous internet access — making them unsuitable for offline or privacy-sensitive environments such as university network labs or corporate intranets.
This project addresses the question: how can a functional, browser-accessible, multi-user group chat system be built and deployed entirely within a LAN using lightweight open-source technologies, with no external dependencies? The system must support real-time message exchange, live presence tracking, and graceful handling of all connection lifecycle events.
2.2 Objectives
Configure and deploy a WebSocket-based group chat server accessible across the LAN, demonstrating IRC-style server architecture.
Connect multiple browser-based clients from different LAN machines and enable real-time bidirectional text communication.
Implement unique-username registration, preventing name conflicts before users enter the chat room.
Enable real-time group message broadcasting so every message is delivered instantly to all connected clients.
Implement live user presence tracking — sidebar list updates dynamically on every join and leave event.
Handle all connection lifecycle events (join, message, disconnect, reconnect) gracefully without crashing the server.
Study client-server architecture and asynchronous socket programming through practical Python and JavaScript implementation.
Observe and document message flow, broadcast behaviour, and reliability of communication within the LAN.
3. System Design and Methodology
3.1 Architecture
The system follows a client-server architecture. The Python server listens on port 8765 (WebSocket) and port 5500 (HTTP, for static files). Any LAN device opens the chat interface in a browser, which establishes a persistent WebSocket connection to the server. The server maintains a dictionary mapping each active WebSocket connection to its registered username, and relays every incoming message to all connected clients simultaneously.

┌──────────────────────────────────────────────────────────┐
│                  LOCAL AREA NETWORK (LAN)                │
│                                                          │
│  [Client A: Browser] ──────────────►                    │
│  [Client B: Browser] ──────────────► [Python Server]    │
│  [Client C: Browser] ──────────────►  WS  : port 8765   │
│                       ◄── Broadcast ─  HTTP: port 5500   │
└──────────────────────────────────────────────────────────┘
Figure 1: LAN Group Chat System Architecture
3.2 Communication Flow
As shown in Figure 2, the message flow begins when the browser opens a WebSocket connection. The user submits their name via the login modal, causing the client to send a JSON 'join' message. The server validates uniqueness, registers the connection, and sends back a 'joined' confirmation along with a broadcast to all others. Subsequent 'message' payloads are broadcast to every client. On disconnect, the server removes the entry and broadcasts a departure notification.

Client                           Server
  │── WebSocket Handshake ───────►│
  │── {type:'join',username:'X'}─►│  Register & validate
  │◄── {type:'joined'} ───────────│  Confirm
  │◄── {type:'users',[...]} ──────│  Send user list
  │── {type:'message',text:'Hi'}─►│  Send message
  │◄── Broadcast to ALL ──────────│  Relay to all clients
  │── [Connection closed] ────────│  Remove user, notify
Figure 2: Client-Server Communication Flow
3.3 Server Working Flowchart

         [START SERVER on 0.0.0.0:8765]
                      │
          [Wait for WebSocket connection]
                      │
           [handler(websocket) invoked]
                      │
            [Receive & parse JSON] ──No──► [Send error]
                      │ Yes
      ┌───────────────┼──────────────┐
  [join]          [message]        [ping]
  Validate        Broadcast        Pong
  Register        to all           reply
      └───────────────┼──────────────┘
          [Disconnect] → Remove user → Broadcast departure
Figure 3: Server Message Handling Flowchart
3.4 Step-by-Step Methodology
Set up the project directory ('correctone') with four files: server.py, index.html, script.js, style.css.
Install the websockets library: pip install websockets.
Implement server.py with asyncio handler, broadcast(), broadcast_users(), and main().
Build the client interface (index.html, script.js, style.css) with a login modal, chat area, and active user sidebar.
Start server: python server.py. Serve client files: python3 -m http.server 5500 --bind 0.0.0.0.
Test locally with multiple browser tabs, then test on LAN by accessing http://[host-IP]:5500/index.html from other devices.
Validate all scenarios: multi-user messaging, duplicate name rejection, user departure, reconnection.
4. Protocol and Technical Background
4.1 IRC and the WebSocket Protocol
IRC (RFC 1459) defines a protocol for real-time text communication via channels, where a server relays messages to all channel members. This project replicates that core mechanism — single shared room, server-side broadcast — using the WebSocket protocol (RFC 6455) instead of raw TCP, because WebSockets are natively supported by all modern browsers without plugins.
The WebSocket handshake begins as an HTTP GET request with 'Upgrade: websocket' and 'Connection: Upgrade' headers. The server responds with HTTP 101 Switching Protocols. From that point on, the connection is a persistent, full-duplex byte stream. All messages in this project are transmitted as JSON-encoded text, providing a structured, human-readable protocol for every interaction.
4.2 IP Addressing, Ports, and Sockets
Within the LAN, each device is identified by a private IP address (RFC 1918 ranges: 192.168.x.x, 10.x.x.x, 172.16.x.x). The server binds to 0.0.0.0, meaning it listens on all interfaces — both the loopback (127.0.0.1) and the LAN IP. Port 8765 is used for WebSocket connections; port 5500 serves static HTML/CSS/JS files. A socket is the combination of IP address and port that uniquely identifies a communication endpoint. The Python websockets library abstracts raw socket management, providing an async-friendly API.
4.3 Group Chat vs One-to-One Chat
In unicast (one-to-one) chat, the server routes each message to a specific recipient based on address lookup. In this project's broadcast model, every message sent by any client is forwarded to all connected clients using asyncio.gather(), which fires concurrent send coroutines simultaneously. The return_exceptions=True parameter ensures that a failed send to one disconnected client does not interrupt delivery to the others — a critical reliability feature.
4.4 Advantages of LAN-Based IRC
Running the chat system within a LAN provides zero external dependency (no internet required), ultra-low latency (typically 1–5 ms round-trip), enhanced data privacy (traffic stays within the local network), and trivial deployment (any machine with Python and a browser can participate). These properties make LAN chat suitable for university labs, corporate intranet environments, and offline team settings.
5. Implementation Details
5.1 Tools and Technologies


Table 1: Tools and Technologies Used
5.2 Server-Side Implementation (server.py)
The server uses a global dictionary clients: Dict[WebSocketServerProtocol, str] to track active connections. The handler() coroutine manages one connection's full lifecycle. It reads messages in an async for loop, parses JSON, and dispatches on the 'type' field. The broadcast() function calls asyncio.gather() across all clients for concurrent delivery. The broadcast_users() function sends an alphabetically sorted user list. Graceful disconnection is handled in the finally block, which removes the entry and notifies remaining clients.
The server binds to 0.0.0.0:8765 so it is reachable from any LAN device, not just localhost. The ping_interval=20 and ping_timeout=20 parameters on websockets.serve() maintain keep-alive heartbeats for idle connections.
5.3 Client-Side Implementation (index.html + script.js)
The client is a single-page web application. On load, a login modal prompts for the user's name. The connect() function creates a WebSocket to ws://[host]:8765, sends a 'join' message on open, and handles incoming messages through typed dispatch: 'joined' enables the input, 'message' renders a chat bubble, 'system' renders a notification, 'users' rebuilds the sidebar list, and 'error' displays a validation message in the modal.
The UI clearly distinguishes outgoing messages (right-aligned), incoming messages (left-aligned), and system events (centred, muted). HTML injection attacks are prevented by the escapeHtml() function, which sanitises all user-supplied text before DOM insertion. The 'Change Name' button closes the current WebSocket and re-opens the login modal, allowing seamless re-registration.
5.4 JSON Message Protocol
All communication uses JSON objects with a 'type' field. The protocol defines: 'join' (client → server, with username), 'joined' (server → client, confirmation), 'message' (bidirectional, with username, text, time), 'system' (server → all, event notifications), 'users' (server → all, sorted username array), 'ping'/'pong' (keep-alive), and 'error' (server → client, validation failures). Every server-generated message includes a 'time' field (HH:MM) from now_str(), ensuring consistent timestamps across all clients.
5.5 Startup and Configuration
Starting the system requires two terminal sessions on the host machine:
# Terminal 1 — WebSocket server
cd correctone && pip install websockets && python server.py

# Terminal 2 — HTTP static file server
python3 -m http.server 5500 --bind 0.0.0.0

LAN clients navigate to http://[host-LAN-IP]:5500/index.html. The host's LAN IP can be found with ifconfig (macOS/Linux) or ipconfig (Windows). The WebSocket connection is automatically directed to the same host on port 8765.
5.6 Server and Client Functions Comparison


Table 2: Comparison of Server and Client Functions
6. Screenshots

[Insert Screenshot Here]
Figure 4: VS Code Explorer — project files (index.html, script.js, server.py, style.css)

[Insert Screenshot Here]
Figure 5: server.py — handler coroutine, broadcast function, and WebSocket server setup

[Insert Screenshot Here]
Figure 6: script.js — WebSocket connect(), addMessage(), and updateUsers() functions

[Insert Screenshot Here]
Figure 7: index.html — HTML structure of the chat interface and login modal

[Insert Screenshot Here]
Figure 8: Login modal — 'Enter your name to join the LAN chat' with Disconnected status

[Insert Screenshot Here]
Figure 9: Client joined as 'arjun' — Connected status, '1 online' in sidebar, join message visible

[Insert Screenshot Here]
Figure 10: Terminal — HTTP server log showing incoming LAN client requests (IP: 10.171.114.208)
7. Results and Analysis
7.1 System Output and Observed Behaviour
The system was tested on a macOS machine (arjundiwakar@Arjuns-MacBook-Air) with multiple browser tabs simulating LAN clients. On server startup, the terminal confirmed: 'WebSocket server running on port 8765'. The HTTP server began serving files on port 5500, with incoming requests logged from 10.171.114.208. On loading the client in a browser, the login modal appeared with the status indicator showing 'Disconnected' in red. After entering the username 'arjun' and clicking 'Join Chat', the modal dismissed, the status turned 'Connected' in green, the sidebar showed '1 online', and the chat area displayed 'You joined the chat.' — confirming the full join sequence operated correctly.
7.2 Multi-Client and Broadcast Results
When additional tabs joined with different usernames, each client's sidebar updated live to reflect the growing participant count, and system messages such as '[name] joined the chat.' appeared simultaneously in all windows. Messages sent from one client appeared in all others within milliseconds, confirming successful broadcast delivery. The duplicate username check correctly rejected re-registration attempts, displaying an error in the login modal and closing the failed WebSocket without disrupting other sessions.
7.3 Reliability and Disconnection Behaviour
Message delivery was reliable across all tests, with no observable packet loss or duplication. Round-trip message latency was under 100 milliseconds, consistent with LAN WebSocket behaviour. On client disconnection (closing a tab), the server's finally block executed correctly: the user was removed from the dictionary, a '[name] left the chat.' message was broadcast to remaining clients, and the active user count decremented accordingly. Reconnection with the same name was permitted, as the server treats each connection as a fresh session.
8. Discussion
8.1 Strengths and Learning Outcomes
The primary strength of this project is its simplicity and self-sufficiency: the entire system runs on any Python-equipped machine without internet access, cloud services, or framework dependencies. The asynchronous design using asyncio handles multiple concurrent clients on a single thread efficiently, demonstrating that high concurrency does not require multi-threading. The browser-based client requires no installation on end devices, making deployment trivially easy across heterogeneous LAN environments.
The project provided practical exposure to WebSocket protocol mechanics, JSON message design, asynchronous Python programming, and DOM manipulation. Debugging live network interactions — particularly the concurrent broadcast and disconnection handling — deepened understanding of event-driven networking beyond what textbook study alone can offer.
8.2 Limitations
The system has no persistent message history: late joiners cannot see prior messages. It supports only a single chat room, with no private messaging or multi-channel support. There is no authentication or access control; any LAN user can join by choosing a name. Communication is unencrypted (plain WebSocket over HTTP), which is acceptable in a trusted LAN but would require WSS/TLS for secure deployments. Finally, the server has no persistence layer; a restart clears all state.
8.3 Challenges and Future Improvements
Key challenges encountered included configuring the server to bind to 0.0.0.0 for LAN accessibility, aligning the HTTP and WebSocket server origins to satisfy browser security policies, and correctly implementing the 'already active' username error flow in the JavaScript client. These were resolved through careful reading of the websockets documentation and browser console debugging.
Future improvements could include: SQLite-backed message history for persistent chat logs; multi-channel support with a channel field in the message protocol; WebSocket Secure (WSS) with TLS certificates for encrypted communication; simple token-based authentication; and Docker containerisation for platform-independent deployment.
9. Conclusion
This project successfully designed, implemented, and tested an IRC-inspired group chat system operating entirely within a Local Area Network. The Python WebSocket server handled multiple concurrent browser-based clients reliably, broadcasting messages in real time, tracking live user presence, and managing all connection lifecycle events gracefully. The browser client, built with standard web technologies, required no installation on client devices and communicated exclusively through persistent WebSocket connections.
All project objectives were met. The implementation provided direct, practical experience with the client-server model, socket programming, the WebSocket protocol, asynchronous I/O, and LAN-based IP addressing — core topics of the Computer Networks curriculum. Message delivery was confirmed to be reliable, low-latency, and consistent across all tested scenarios. The project demonstrates conclusively that a fully functional, self-contained, real-time group communication system can be built within a LAN using only Python and standard web technologies, without any external infrastructure.
References
[1]  J. Oikarinen and D. Reed, "Internet Relay Chat Protocol," RFC 1459, IETF, May 1993. [Online]. Available: https://www.rfc-editor.org/rfc/rfc1459
[2]  C. Kalt, "Internet Relay Chat: Architecture," RFC 2810, IETF, Apr. 2000. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2810
[3]  I. Fette and A. Melnikov, "The WebSocket Protocol," RFC 6455, IETF, Dec. 2011. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6455
[4]  Y. Rekhter et al., "Address Allocation for Private Internets," RFC 1918, IETF, Feb. 1996.
[5]  A. S. Tanenbaum and D. J. Wetherall, Computer Networks, 5th ed. Prentice Hall, 2011.
[6]  J. F. Kurose and K. W. Ross, Computer Networking: A Top-Down Approach, 8th ed. Pearson, 2021.
[7]  W. R. Stevens, B. Fenner, and A. M. Rudoff, UNIX Network Programming, Vol. 1, 3rd ed. Addison-Wesley, 2003.
[8]  Python Software Foundation, "asyncio — Asynchronous I/O," Python 3.10 Docs. https://docs.python.org/3/library/asyncio.html
[9]  aaugustin, "websockets — Python WebSocket library," Read the Docs. https://websockets.readthedocs.io/
[10] Mozilla Developer Network, "Writing WebSocket client applications," MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
Appendix
A. Server Source Code (server.py)
import asyncio, json
from datetime import datetime
from typing import Dict
import websockets
from websockets.exceptions import ConnectionClosed

clients: Dict[websockets.WebSocketServerProtocol, str] = {}

def now_str(): return datetime.now().strftime('%H:%M')

async def broadcast(payload: dict):
    if not clients: return
    msg = json.dumps(payload)
    await asyncio.gather(*[c.send(msg) for c in list(clients.keys())],
                         return_exceptions=True)

async def broadcast_users():
    users = sorted(clients.values(), key=str.lower)
    await broadcast({'type': 'users', 'users': users})

async def handler(websocket):
    username = None
    try:
        async for raw in websocket:
            try: data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send(json.dumps({'type':'error',
                    'message':'Invalid message format.'})); continue
            msg_type = data.get('type')
            if msg_type == 'join':
                req = str(data.get('username','')).strip()
                if not req:
                    await websocket.send(json.dumps({'type':'error',
                        'message':'Name cannot be empty.'})); continue
                if req.lower() in (n.lower() for n in clients.values()):
                    await websocket.send(json.dumps({'type':'error',
                        'message':'Name already active.'})); continue
                clients[websocket] = req; username = req
                await websocket.send(json.dumps({'type':'joined',
                    'username':req,'time':now_str()}))
                await broadcast({'type':'system',
                    'message':f'{req} joined the chat.','time':now_str()})
                await broadcast_users()
            elif msg_type == 'message':
                if websocket not in clients: continue
                text = str(data.get('text','')).strip()
                if not text: continue
                await broadcast({'type':'message',
                    'username':clients[websocket],'text':text,'time':now_str()})
            elif msg_type == 'ping':
                await websocket.send(json.dumps({'type':'pong','time':now_str()}))
    except ConnectionClosed: pass
    finally:
        if websocket in clients:
            name = clients.pop(websocket)
            await broadcast({'type':'system',
                'message':f'{name} left the chat.','time':now_str()})
            await broadcast_users()

async def main():
    async with websockets.serve(handler,'0.0.0.0',8765,
            ping_interval=20,ping_timeout=20):
        print('WebSocket server running on port 8765')
        await asyncio.Future()

if __name__ == '__main__': asyncio.run(main())

B. Key Client JavaScript (script.js excerpt)
function connect(username) {
  myName = username.trim();
  const proto = location.protocol==='https:'?'wss:':'ws:';
  ws = new WebSocket(`${proto}//${location.hostname}:8765`);
  ws.onopen  = () => { setConnection(true);
    ws.send(JSON.stringify({type:'join',username:myName})); };
  ws.onmessage = e => {
    const d = JSON.parse(e.data);
    if(d.type==='joined')   { enableInput(); }
    else if(d.type==='message') { addMessage(d); }
    else if(d.type==='system')  { addMessage(d); }
    else if(d.type==='users')   { updateUsers(d.users); }
    else if(d.type==='error')   { showError(d.message); }
  };
  ws.onclose = () => setConnection(false);
}

C. Setup Commands Summary
pip install websockets
python server.py                              (Terminal 1)
python3 -m http.server 5500 --bind 0.0.0.0   (Terminal 2)
Access on same machine: http://127.0.0.1:5500/index.html
Access on LAN device:   http://[host-IP]:5500/index.html
Find host IP (macOS):   ifconfig | grep 'inet '
Find host IP (Windows): ipconfig | findstr IPv4
