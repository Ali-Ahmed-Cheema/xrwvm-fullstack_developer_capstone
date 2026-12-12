FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . ./
RUN mkdir -p /usr/local/share/nltk_data/sentiment
COPY sentiment/vader_lexicon.zip /usr/local/share/nltk_data/sentiment/vader_lexicon.zip

ENV FLASK_APP=app.py
ENV FLASK_DEBUG=0
ENV NLTK_DATA=/usr/local/share/nltk_data
EXPOSE 5050
CMD ["flask", "run", "--host=0.0.0.0", "--port=5050"]
