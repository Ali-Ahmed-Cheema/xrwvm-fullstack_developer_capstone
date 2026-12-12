# Best Cars Dealership Application

**Repository:** `xrwvm-fullstack_developer_capstone`

**Project name:** `fullstack_developer_capstone`

**Project:** Best Cars — Full Stack Application Development Capstone

This application combines a Django site for user accounts and car inventory, a
React interface, an Express API backed by MongoDB for dealerships and reviews,
and a Flask sentiment-analysis service.

## Fork the course template

The official starting point is
[IBM Skills Network's capstone template](https://github.com/ibm-developer-skills-network/xrwvm-fullstack_developer_capstone).
Use GitHub's **Fork** button to create your copy under your own GitHub account.
This local checkout tracks that source repository as `upstream`; after creating
your fork, add it as `origin`:

```powershell
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/xrwvm-fullstack_developer_capstone.git
git remote -v
```

Review and commit your changes before pushing them to your fork. The public
README URL for the final submission will use your username:
`https://github.com/YOUR_GITHUB_USERNAME/xrwvm-fullstack_developer_capstone/blob/main/README.md`.

## Local development

The Django application is in `server/`. Install Python dependencies with
`python3 -m pip install -r server/requirements.txt`, then run migrations and
start Django from the `server/` directory:

```powershell
cd server
python3 manage.py migrate
python3 manage.py populate_cars
python3 manage.py runserver
```

Create an admin account with `python3 manage.py createsuperuser`. In local
development, run the React client in a second terminal with
`cd server/frontend; npm start`. The API proxy expects Django at
`http://localhost:8000`.

The Node/MongoDB API and sentiment service have their own setup instructions
and container definitions in `server/database/` and
`server/djangoapp/microservices/`. React source is in `server/frontend/`.

To run the complete containerized stack, set a private `DJANGO_SECRET_KEY` and
run `docker compose -f server/docker-compose.yml up --build`. The Django site
is served on port 8000, Mongo Express on port 8081, the API on port 3030, and
sentiment analysis on port 5050. Wait for `web` to become healthy in
`docker compose -f server/docker-compose.yml ps` before opening port 8000.
Docker Desktop is required. The production image collects the React assets
during its build, and WhiteNoise serves them from Django under `/static/`.

The Kubernetes manifests are in `server/deployment.yml`. Build and publish the
images named in that file to a registry accessible by your cluster, create the
`bestcars-secrets` Secret with a `django-secret-key` key, then apply the
manifest. Set `DJANGO_ALLOWED_HOSTS` to the hostname assigned by your cluster
before exposing the app publicly.