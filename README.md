# Podman DevOps mini project

Every push or pull request runs the Node.js HTTP tests. Passing runs build an OCI image with Podman, retain the archive, and deploy the image to a temporary GitHub-hosted Linux runner. The demo records the HTTP response, Podman health status, application logs, an intentional stop, and successful recovery.

## Illustrated walkthrough

[![Follow a change from tests to a health check](docs/walkthrough.gif)](https://raw.githubusercontent.com/adithybommanahalli-ui/podman-devops-mini-project/main/docs/walkthrough.mp4)

[Download the 12-second video with sound (MP4)](https://raw.githubusercontent.com/adithybommanahalli-ui/podman-devops-mini-project/main/docs/walkthrough.mp4)

## Local tests

Run `node --test` with Node.js 24. No dependency installation is needed.

## Demo in GitHub Actions

Open the **Podman DevOps demo** workflow. In a successful run, expand **Deploy, monitor, and check recovery**. Download **deployment-evidence** to review logs and **devops-image** to obtain the OCI archive. The image tag contains the run's commit SHA. The test deployment is reachable from the runner during the job. The container is removed when that job ends.

## Repeat the demo on a Linux host with Podman

```bash
export DEMO_IMAGE=localhost/devops-demo:local
podman build -t "$DEMO_IMAGE" .
bash scripts/demo.sh
```

The script uses host port 18000 by default. Set `DEMO_PORT` to an unused port if needed. For a live demo after the script ends, start the image separately using `podman run --rm -p 127.0.0.1:18000:8000 "$DEMO_IMAGE"`.

## Browser demonstration

With Node.js 24 installed, run `node server.js` and open http://127.0.0.1:8000/ in a browser. The monitor probes /health every five seconds. Use the endpoint inspector to compare the JSON responses for /, /health and /missing. The home route serves HTML to browser requests and retains JSON for API clients.

## Check the HTTP responses

With the local server running, compare these requests against [server.js](server.js).

| Request | Expected status | Response |
| --- | --- | --- |
| `GET /` with `Accept: text/html` | 200 | Browser dashboard |
| `GET /health` | 200 | `{"status":"ok"}` |
| `GET /missing` | 404 | `{"error":"Not found"}` |
| `POST /health` | 405 | `Allow: GET` header |

The server logs the method, path and status for each request. Compare those entries with the deployment logs from the workflow.

## Author

Aditya Basavaraj
