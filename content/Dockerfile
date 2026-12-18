FROM python:3.12-slim

WORKDIR /app
ENV REFERENCE_INDEX=/data/reference.sqlite \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && python -c "import sqlite3; sqlite3.connect(':memory:').execute('CREATE VIRTUAL TABLE probe USING fts5(text)')"
COPY reference_api.py .

USER 65532:65532
EXPOSE 8094
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD ["python", "-c", "from urllib.request import urlopen; urlopen('http://127.0.0.1:8094/health', timeout=3).close()"]
CMD ["python", "-m", "uvicorn", "reference_api:app", "--host", "0.0.0.0", "--port", "8094", "--no-access-log"]
