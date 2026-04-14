import asyncio
import json
from datetime import datetime
from typing import Dict

import websockets
from websockets.exceptions import ConnectionClosed

clients: Dict[websockets.WebSocketServerProtocol, str] = {}


def now_str() -> str:
    return datetime.now().strftime('%H:%M')


async def broadcast(payload: dict):
    if not clients:
        return
    message = json.dumps(payload)
    await asyncio.gather(*[client.send(message) for client in list(clients.keys())], return_exceptions=True)


async def broadcast_users():
    users = sorted(clients.values(), key=str.lower)
    await broadcast({"type": "users", "users": users})


async def handler(websocket):
    username = None
    try:
        async for raw in websocket:
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send(json.dumps({"type": "error", "message": "Invalid message format."}))
                continue

            msg_type = data.get("type")

            if msg_type == "join":
                requested = str(data.get("username", "")).strip()
                if not requested:
                    await websocket.send(json.dumps({"type": "error", "message": "Name cannot be empty."}))
                    continue
                if requested.lower() in (name.lower() for name in clients.values()):
                    await websocket.send(json.dumps({"type": "error", "message": "This name is already active. Use another one."}))
                    continue

                clients[websocket] = requested
                username = requested
                await websocket.send(json.dumps({"type": "joined", "username": username, "time": now_str()}))
                await broadcast({"type": "system", "message": f"{username} joined the chat.", "time": now_str()})
                await broadcast_users()

            elif msg_type == "message":
                if websocket not in clients:
                    await websocket.send(json.dumps({"type": "error", "message": "Please join first."}))
                    continue
                text = str(data.get("text", "")).strip()
                if not text:
                    continue
                await broadcast({
                    "type": "message",
                    "username": clients[websocket],
                    "text": text,
                    "time": now_str(),
                })

            elif msg_type == "ping":
                await websocket.send(json.dumps({"type": "pong", "time": now_str()}))

            else:
                await websocket.send(json.dumps({"type": "error", "message": "Unknown action."}))

    except ConnectionClosed:
        pass
    finally:
        if websocket in clients:
            left_name = clients.pop(websocket)
            await broadcast({"type": "system", "message": f"{left_name} left the chat.", "time": now_str()})
            await broadcast_users()


async def main():
    async with websockets.serve(handler, "0.0.0.0", 8765, ping_interval=20, ping_timeout=20):
        print("WebSocket server running on port 8765")
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
