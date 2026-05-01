async function testRoadmap() {
    try {
        const response = await fetch('http://localhost:3000/api/generate-roadmap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: 'Software Engineer' })
        });
        const text = await response.text();
        console.log("Status:", response.status);
        console.log("Response:", text);
    } catch (e) {
        console.error("Fetch failed", e);
    }
}
testRoadmap();
