FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home --uid 10001 formfit && chown -R formfit:formfit /app
USER formfit
EXPOSE 8000
CMD ["python", "-m", "scripts.container_start"]
