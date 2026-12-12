try {
  const response = await fetch('http://127.0.0.1:8000/health');
  if (!response.ok || (await response.json()).status !== 'ok') process.exitCode = 1;
} catch {
  process.exitCode = 1;
}
