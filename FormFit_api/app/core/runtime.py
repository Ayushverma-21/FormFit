"""Platform setup that must run before the application event loop is created."""
import asyncio
import sys


def configure_event_loop():
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
