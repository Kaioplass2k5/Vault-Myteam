# Official CPU server b12949. The image includes architecture-specific backends and ffmpeg.
FROM ghcr.io/ggml-org/llama.cpp:server@sha256:df64ba4823d816624f4e14e6e79da6d1f876925905a7a4fb72a1ec868d5b5959

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && python3 -m venv /opt/tutor
ENV PATH="/opt/tutor/bin:/app:${PATH}" PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    TUTOR_HOST=0.0.0.0 IMAGEIO_FFMPEG_EXE=/usr/bin/ffmpeg
WORKDIR /app/tutor
COPY tutor/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY tutor/*.py ./
COPY mobile/grammarChapters.json mobile/grammarLessonBank.json mobile/grammarTransfer.json \
     mobile/grammarWorkshop.json mobile/chapterWriting.json mobile/roleplayMissions.json /app/mobile/
COPY content/tracks/*.json /app/content/tracks/
RUN groupadd -g 10001 tutor && useradd -u 10001 -g tutor --create-home tutor \
    && install -d -o tutor -g tutor /app/tutor/models /app/tutor/.data
USER tutor
EXPOSE 8091
HEALTHCHECK --interval=30s --timeout=5s --start-period=30m \
    CMD ["curl", "-fsS", "http://127.0.0.1:8091/health"]
ENTRYPOINT ["sh","-ec","python setup_model.py && python setup_text.py && exec python run.py"]
