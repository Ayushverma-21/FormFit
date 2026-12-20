"""Start the API with a Psycopg-compatible event loop on Windows and Linux."""
import argparse

import uvicorn

from app.core.runtime import configure_event_loop


def main():
    parser = argparse.ArgumentParser(description='Run the FormFit API')
    parser.add_argument('--host', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=8000)
    parser.add_argument('--reload', action='store_true')
    args = parser.parse_args()
    configure_event_loop()
    uvicorn.run('app.main:app', host=args.host, port=args.port, reload=args.reload, loop='asyncio')


if __name__ == '__main__':
    main()
