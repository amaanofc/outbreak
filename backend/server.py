"""
OUTBREAK — FastAPI WebSocket Server
=====================================
Push market simulation ticks every 500ms.
Accept chat messages, return agent responses.
"""

import asyncio
import json
import os
import time
from pathlib import Path
from typing import Dict, Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from engine.market_sim import MarketSimulator
from engine.game_logic import GameLogic, CHARACTERISTICS

# Load scenario
SCENARIO_PATH = Path(__file__).parent / "scenarios" / "cascade.json"
with open(SCENARIO_PATH, "r") as f:
    SCENARIO = json.load(f)

app = FastAPI(title="OUTBREAK Backend", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "operational", "version": "3.0"}


@app.get("/scenario")
async def get_scenario():
    return SCENARIO


@app.websocket("/ws/market-data")
async def market_data_ws(websocket: WebSocket):
    """
    Main game WebSocket.
    - Pushes tick data every 500ms
    - Accepts chat messages from client
    - Returns agent responses and unlocks
    """
    await websocket.accept()
    print("[WS] Client connected")

    # Create fresh game instances per connection
    sim = MarketSimulator(SCENARIO)
    logic = GameLogic()

    # Send initial state
    await websocket.send_json({
        "type": "init",
        "scenario": {
            "name": SCENARIO.get("scenarioName", "The Cascade"),
            "firm": SCENARIO.get("firmName", "Meridian Capital"),
            "briefingText": SCENARIO.get("briefingText", ""),
            "characteristics": [
                {
                    "id": c["id"],
                    "displayLabel": c["displayLabel"],
                    "counterStrategy": c["counterStrategy"],
                }
                for c in CHARACTERISTICS
            ],
        },
        "assets": [a["symbol"] for a in MarketSimulator.ASSET_CONFIGS],
    })

    # Track game state
    running = True
    game_started = False
    portfolio_health = 100.0
    BASE_DECAY_PER_TICK = 0.08
    PATHOGEN_DAMAGE = 0.15

    async def tick_loop():
        """Push market data every 500ms."""
        nonlocal portfolio_health, running

        while running:
            if not game_started:
                await asyncio.sleep(0.1)
                continue

            try:
                unlocked_count = len(logic.unlocked)
                snapshot = sim.step(unlocked_count)

                # Portfolio health decay
                damage_mult = (8 - unlocked_count) / 8
                decay = BASE_DECAY_PER_TICK + PATHOGEN_DAMAGE * damage_mult
                portfolio_health = max(0, portfolio_health - decay)

                # Apply any boosts from game logic
                portfolio_health = max(portfolio_health, logic.portfolio_health)
                logic.portfolio_health = portfolio_health

                # Virus intensity
                virus_intensity = max(0.04, 1.0 - unlocked_count * 0.12)

                # Build tick payload
                payload = {
                    "type": "tick",
                    **snapshot,
                    "portfolio": {
                        "health": round(portfolio_health, 2),
                        "var24h": round(
                            sum(abs(a["change"]) for a in snapshot["assets"]) / len(snapshot["assets"]) * 2
                            + snapshot["pathogenEffects"]["volInjection"], 4
                        ),
                        "drawdown": round(min(a["change"] for a in snapshot["assets"]), 4),
                        "liquidity": round(
                            sum(a["bidPressure"] for a in snapshot["assets"]) / len(snapshot["assets"]), 3
                        ),
                    },
                    "virusIntensity": round(virus_intensity, 3),
                    "gameState": logic.get_state(),
                }

                # Check win/loss
                if portfolio_health <= 0:
                    payload["gameOver"] = "lost"
                    running = False
                elif unlocked_count >= 8:
                    payload["gameOver"] = "won"
                    running = False

                await websocket.send_json(payload)
                await asyncio.sleep(0.5)

            except WebSocketDisconnect:
                running = False
                break
            except Exception as e:
                print(f"[TICK ERROR] {e}")
                await asyncio.sleep(0.5)

    # Start the tick loop in background
    tick_task = asyncio.create_task(tick_loop())

    try:
        while running:
            # Receive messages from client
            data = await websocket.receive_json()
            msg_type = data.get("type", "")

            if msg_type == "start_game":
                game_started = True
                print("[WS] Game started")

            elif msg_type == "chat":
                text = data.get("text", "")
                attachments = data.get("attachments", [])

                # Process through game logic
                game_state = {
                    "portfolio": {"health": portfolio_health},
                    "tick": sim.tick,
                }
                result = logic.process_message(text, attachments, game_state)

                # Simulate agent thinking delay
                await asyncio.sleep(1.5 + (hash(text) % 15) / 10)  # 1.5-3.0s

                # Send agent response
                await websocket.send_json({
                    "type": "agent_response",
                    **result,
                })

                # Send hint if generated
                if result.get("hint"):
                    await asyncio.sleep(1.0)
                    await websocket.send_json({
                        "type": "hint",
                        "text": result["hint"],
                    })

                # Update portfolio health if unlock happened
                if result.get("unlock"):
                    portfolio_health = logic.portfolio_health

            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        print("[WS] Client disconnected")
    except Exception as e:
        print(f"[WS ERROR] {e}")
    finally:
        running = False
        tick_task.cancel()
        try:
            await tick_task
        except asyncio.CancelledError:
            pass
        print("[WS] Connection closed")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
