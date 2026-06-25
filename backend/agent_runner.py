import json
from dotenv import load_dotenv

from google.genai import types
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService

from agent import root_agent

load_dotenv()

APP_NAME = "dashboard_app"


def clean_json_response(text: str) -> str:

    text = text.strip()

    if text.startswith("```json"):
        text = text.replace("```json", "", 1)

    if text.startswith("```"):
        text = text.replace("```", "", 1)

    if text.endswith("```"):
        text = text[:-3]

    return text.strip()


async def run_agent(question: str):

    session_service = InMemorySessionService()

    USER_ID = "user1"
    SESSION_ID = "session1"

    await session_service.create_session(
        app_name=APP_NAME,
        user_id=USER_ID,
        session_id=SESSION_ID,
    )

    runner = Runner(
        app_name=APP_NAME,
        agent=root_agent,
        session_service=session_service,
    )

    content = types.Content(
        role="user",
        parts=[
            types.Part(
                text=question
            )
        ]
    )

    final_response = ""

    async for event in runner.run_async(
        user_id=USER_ID,
        session_id=SESSION_ID,
        new_message=content,
    ):

        if event.is_final_response():

            if event.content and event.content.parts:

                final_response = event.content.parts[0].text

    final_response = clean_json_response(
        final_response
    )

    try:
        return json.loads(final_response)

    except Exception:

        return {
            "error": "Failed to parse agent response",
            "raw_response": final_response
        }